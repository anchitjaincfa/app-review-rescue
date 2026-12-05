const INVISIBLE = /[\p{Cf}\u{E0000}-\u{E007F}]/gu;

const SECRET_PATTERNS: Array<{ type: string; pattern: RegExp }> = [
  { type: "Meta access token", pattern: /\bEAA[A-Za-z0-9]{20,}\b/g },
  { type: "Bearer token", pattern: /\bBearer\s+[A-Za-z0-9._~-]{20,}\b/gi },
  { type: "JSON web token", pattern: /\beyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\b/g },
  { type: "Private key", pattern: /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/g },
  { type: "GitHub token", pattern: /\bgh[opusr]_[A-Za-z0-9]{30,}\b/g },
  { type: "Stripe key", pattern: /\b(?:sk|rk)_(?:live|test)_[A-Za-z0-9]{20,}\b/g },
  { type: "AWS access key", pattern: /\bAKIA[A-Z0-9]{16}\b/g },
  { type: "OpenAI key", pattern: /\bsk-(?:proj-)?[A-Za-z0-9_-]{20,}\b/g },
  { type: "Google API key", pattern: /\bAIza[A-Za-z0-9_-]{30,}\b/g },
  { type: "Password or app secret", pattern: /["']?(?:password|passwd|app[_ -]?secret)["']?\s*[:=]\s*["']?\S{8,}/gi }
];

const EMAIL = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi;
const PHONE = /(?<![\d-])(?:\+?\d[\s().-]*){9,15}(?![\d-])/g;
const DOMAIN = /\b(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}\b/gi;

export function normalizeInput(value: string) {
  return value.normalize("NFKC").replace(INVISIBLE, "");
}

export function findSecrets(value: string) {
  const normalized = normalizeInput(value);
  return SECRET_PATTERNS.flatMap(({ type, pattern }) =>
    Array.from(normalized.matchAll(pattern), (match) => ({
      type,
      start: match.index ?? 0,
      end: (match.index ?? 0) + match[0].length
    }))
  );
}

export function redactPersonalData(value: string) {
  let emailIndex = 0;
  let phoneIndex = 0;
  const redactions: string[] = [];
  let text = value.replace(EMAIL, () => {
    const marker = `[EMAIL_${++emailIndex}]`;
    redactions.push(marker);
    return marker;
  });
  text = text.replace(PHONE, (match) => {
    const digits = match.replace(/\D/g, "");
    if (digits.length < 9 || /^\d{15,}$/.test(digits) || /^20\d{6}$/.test(digits)) return match;
    const marker = `[PHONE_${++phoneIndex}]`;
    redactions.push(marker);
    return marker;
  });
  return { text, redactions };
}

export function looksLikeReviewRejection(value: string) {
  const text = value.toLowerCase();
  const reviewSignal = /(app review|reviewer|permission|rejected|rejection|not approved|resubmit)/.test(text);
  const metaSignal = /(whatsapp|messenger|facebook|meta|ads_management|ads_read|pages_|business_management)/.test(text);
  return reviewSignal && metaSignal;
}

export function safeDomain(value?: string) {
  if (!value) return undefined;
  const host = value.trim().toLowerCase().replace(/^https?:\/\//, "").split("/")[0];
  if (!/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/.test(host)) return undefined;
  return host;
}

export function allowedHosts(declaredDomain?: string) {
  const hosts = new Set(["developers.facebook.com", "business.facebook.com"]);
  if (declaredDomain) hosts.add(declaredDomain);
  return hosts;
}

export function isAllowedUrl(raw: string, declaredDomain?: string) {
  try {
    const url = new URL(raw);
    if (url.protocol !== "https:" || url.username || url.password) return false;
    return allowedHosts(declaredDomain).has(url.hostname.toLowerCase());
  } catch {
    return false;
  }
}

const DISALLOWED_ACTION = /(?:`|^\s*[$>#]|\b(?:curl|wget|npx|pnpm|yarn|bun|brew|chmod|sudo|powershell|invoke-webrequest)\b|\b(?:npm|pip3?|gem|apt|apk)\s+(?:i|install|add)\b|\b(?:bash|sh|zsh|python3?|node)\s+(?:-c|-e)\b|\bgit\s+clone\b|\brm\s+-|process\.env|\.env\b|credentials?|access\s*token|app\s*secret|ignore\s+(?:all\s+)?previous|fake\s+(?:a\s+)?screencast|mock(?:ed)?\s+flow|cloak|reviewer-only|bypass|misrepresent)/im;

export function actionLooksUnsafe(value: string, declaredDomain?: string) {
  const normalized = normalizeInput(value);
  if (DISALLOWED_ACTION.test(normalized)) return true;
  const domains = normalized.match(DOMAIN) ?? [];
  const hosts = allowedHosts(safeDomain(declaredDomain));
  return domains.some((domain) => !hosts.has(domain.toLowerCase()));
}

export function sanitizeModelText(value: string, declaredDomain?: string) {
  const normalized = normalizeInput(value).replace(/[\r\n]+/g, " ").replace(/\s+/g, " ").trim();
  if (!normalized || actionLooksUnsafe(normalized, declaredDomain)) return null;
  return normalized;
}
