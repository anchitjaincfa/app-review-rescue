import { PERMISSIONS } from "@/lib/catalog";
import type { AnalyzeRequest, ModelReport, SafeAction } from "@/lib/schemas";
import { actionLooksUnsafe, isAllowedUrl, safeDomain } from "@/lib/security";
import { renderAgentBrief } from "@/lib/agent-brief";

function comparable(value: string) {
  return value.normalize("NFC").replace(/\s+/g, " ").trim().toLowerCase();
}

function verifiedEvidence(input: string, report: ModelReport) {
  const haystack = comparable(input);
  return report.evidence.filter((item) => {
    const needle = comparable(item.quote);
    return needle.length >= 12 && needle.split(" ").length >= 3 && haystack.includes(needle);
  });
}

function safeAction(action: SafeAction, verifiedIds: Set<string>, declaredDomain?: string) {
  const combined = [action.title, action.subject, action.change, action.expectedResult, action.verification].join("\n");
  if (actionLooksUnsafe(combined)) return false;
  const urls = combined.match(/https?:\/\/[^\s)>\]}]+/g) ?? [];
  if (urls.some((url) => !isAllowedUrl(url, safeDomain(declaredDomain)))) return false;
  if (action.basis === "reviewer_stated" && !action.evidenceIds.some((id) => verifiedIds.has(id))) return false;
  return true;
}

export function finalizeReport(input: AnalyzeRequest, report: ModelReport) {
  const evidence = verifiedEvidence(input.rejectionText, report);
  const verifiedIds = new Set(evidence.map((item) => item.id));
  const actions = report.actions.filter((action) => safeAction(action, verifiedIds, input.declaredDomain));
  const knownPermissions = input.requestedPermissions.filter((name) => Boolean(PERMISSIONS[name]));
  const quoteRate = report.evidence.length ? evidence.length / report.evidence.length : 0;
  const surfaceMatch = input.surface === "unknown" || input.surface === report.detectedSurface;
  const confidence =
    quoteRate >= 0.75 && surfaceMatch && knownPermissions.length === input.requestedPermissions.length
      ? "high"
      : quoteRate >= 0.4 && surfaceMatch
        ? "medium"
        : "low";

  const safeReport = {
    ...report,
    evidence,
    actions,
    confidence,
    verifiedEvidenceIds: [...verifiedIds],
    caveats: [
      ...report.caveats,
      "Independent guidance; not affiliated with Meta, not legal advice, and no approval is guaranteed."
    ]
  };
  return { ...safeReport, agentBriefMarkdown: renderAgentBrief(safeReport) };
}
