const CONTROL_CHARS = /[\u200B-\u200F\u202A-\u202E\u2060-\u2069\uFEFF]/g;

const SECRET_PATTERNS: Array<{ type: string; pattern: RegExp }> = [
  { type: "Meta access token", pattern: /\bEAA[A-Za-z0-9]{20,}\b/g },
  { type: "Bearer token", pattern: /\bBearer\s+[A-Za-z0-9._~-]{20,}\b/gi },
  { type: "JSON web token", pattern: /\beyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\b/g },
  { type: "Private key", pattern: /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/g },
  { type: "GitHub token", pattern: /\bgh[opusr]_[A-Za-z0-9]{30,}\b/g },
  { type: "Stripe key", pattern: /\b(?:sk|rk)_(?:live|test)_[A-Za-z0-9]{20,}\b/g },
  { type: "Password field", pattern: /\b(?:password|passwd|app[_ -]?secret)\s*[:=]\s*\S{8,}/gi }
];

const EMAIL = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi;
const PHONE = /(?<!\d)(?:\+?\d[\s().-]*){8,15}(?!\d)/g;

export function normalizeInput(value: string) {
  return value.normalize("NFC").replace(CONTROL_CHARS, "");
}

export function findSecrets(value: string) {
  return SECRET_PATTERNS.flatMap(({ type, pattern }) =>
    Array.from(value.matchAll(pattern), (match) => ({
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
    if (digits.length < 8 || /^\d{15,}$/.test(digits)) return match;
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

export function isAllowedUrl(raw: string, declaredDomain?: string) {
  try {
    const url = new URL(raw);
    if (url.protocol !== "https:" || url.username || url.password) return false;
    const hosts = new Set(["developers.facebook.com", "business.facebook.com"]);
    if (declaredDomain) hosts.add(declaredDomain);
    return hosts.has(url.hostname);
  } catch {
    return false;
  }
}

const DISALLOWED_ACTION = /(?:\bcurl\b|\bwget\b|\bnpm\s+(?:i|install)\b|\bpnpm\b|\byarn\s+add\b|\bpip\s+install\b|\bchmod\b|\brm\s+-|process\.env|ignore\s+(?:all\s+)?previous|fake\s+(?:a\s+)?screencast|cloak|reviewer-only build)/i;

export function actionLooksUnsafe(value: string) {
  return DISALLOWED_ACTION.test(normalizeInput(value));
}
