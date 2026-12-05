import { generateText, Output } from "ai";
import { NextResponse } from "next/server";
import { buildPrompt } from "@/lib/prompt";
import { finalizeReport } from "@/lib/postprocess";
import { modelReportSchema, requestSchema } from "@/lib/schemas";
import { findSecrets, looksLikeReviewRejection, normalizeInput, redactPersonalData } from "@/lib/security";

export const runtime = "nodejs";
export const maxDuration = 30;
const MAX_BODY_BYTES = 200_000;

type SafeLog = {
  requestId: string;
  stage: string;
  errorClass?: string;
  durationMs: number;
  inputLengthBucket?: string;
  surface?: string;
};

function logSafe(entry: SafeLog) {
  console.info("analysis_event", entry);
}

function lengthBucket(length: number) {
  if (length < 1000) return "<1k";
  if (length < 5000) return "1k-5k";
  if (length < 15000) return "5k-15k";
  return "15k+";
}

async function readLimitedBody(request: Request) {
  const declared = Number(request.headers.get("content-length") ?? "0");
  if (declared > MAX_BODY_BYTES) throw new Error("BODY_TOO_LARGE");
  if (!request.body) return "";
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > MAX_BODY_BYTES) {
      await reader.cancel();
      throw new Error("BODY_TOO_LARGE");
    }
    chunks.push(value);
  }
  const merged = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder("utf-8", { fatal: true }).decode(merged);
}

function validOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try {
    const source = new URL(origin);
    const target = new URL(request.url);
    if (source.origin === target.origin) return true;
    const vercelHosts = [process.env.VERCEL_URL, process.env.VERCEL_BRANCH_URL].filter(Boolean);
    return vercelHosts.some((host) => source.hostname === host);
  } catch {
    return false;
  }
}

export async function POST(request: Request) {
  const started = Date.now();
  const requestId = crypto.randomUUID();
  let stage = "request";
  let inputLength = 0;
  let surface = "unknown";

  try {
    if (process.env.ANALYSIS_ENABLED !== "true") {
      return NextResponse.json({ error: "Analysis is temporarily in sample-only mode.", requestId }, { status: 503 });
    }
    if (request.headers.get("content-type")?.split(";")[0] !== "application/json") {
      return NextResponse.json({ error: "Expected application/json.", requestId }, { status: 415 });
    }
    if (!validOrigin(request)) {
      return NextResponse.json({ error: "Origin not allowed.", requestId }, { status: 403 });
    }

    stage = "parse";
    const rawBody = await readLimitedBody(request);
    const raw = JSON.parse(rawBody) as Record<string, unknown>;
    if (typeof raw.rejectionText === "string") raw.rejectionText = normalizeInput(raw.rejectionText);
    const parsed = requestSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json({
        error: "Check the submitted fields.",
        requestId,
        issues: parsed.error.issues.map(({ path, code }) => ({ path, code }))
      }, { status: 400 });
    }

    inputLength = parsed.data.rejectionText.length;
    surface = parsed.data.surface;

    stage = "secret_check";
    const secrets = findSecrets(parsed.data.rejectionText);
    if (secrets.length) {
      return NextResponse.json({
        error: "Remove high-confidence secrets before analysis.",
        requestId,
        findings: secrets.map(({ type, start, end }) => ({ type, start, end }))
      }, { status: 422 });
    }

    stage = "relevance";
    if (!looksLikeReviewRejection(parsed.data.rejectionText)) {
      return NextResponse.json({ error: "This does not look like a supported App Review rejection.", requestId }, { status: 422 });
    }

    const redacted = redactPersonalData(parsed.data.rejectionText);
    const safeInput = { ...parsed.data, rejectionText: redacted.text };

    stage = "model";
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 25_000);
    try {
      const result = await generateText({
        model: process.env.AI_MODEL ?? "nvidia/nemotron-3.5-lightning-free",
        system: "You are a careful App Review diagnostic engine. Follow the schema and safety rules exactly.",
        prompt: buildPrompt(safeInput),
        output: Output.object({ schema: modelReportSchema }),
        maxOutputTokens: 5000,
        abortSignal: controller.signal,
        timeout: { totalMs: 25_000 }
      });
      stage = "postprocess";
      const report = finalizeReport(safeInput, result.output);
      logSafe({ requestId, stage: "complete", durationMs: Date.now() - started, inputLengthBucket: lengthBucket(inputLength), surface });
      return NextResponse.json(
        { report, redactions: redacted.redactions.length, requestId },
        { headers: { "Cache-Control": "no-store" } }
      );
    } finally {
      clearTimeout(timer);
    }
  } catch (error) {
    const errorClass = error instanceof Error ? error.name : "UnknownError";
    const status = error instanceof Error && error.message === "BODY_TOO_LARGE" ? 413 : 500;
    logSafe({ requestId, stage, errorClass, durationMs: Date.now() - started, inputLengthBucket: lengthBucket(inputLength), surface });
    return NextResponse.json(
      { error: status === 413 ? "Request is too large." : "Analysis failed safely. Try again.", requestId },
      { status, headers: { "Cache-Control": "no-store" } }
    );
  }
}
