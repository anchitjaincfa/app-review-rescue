# Architecture

Browser -> Next.js route -> Vercel AI Gateway -> pinned model -> validated report -> browser.

The application is stateless. Input is normalized, checked for secrets, redacted, and relevance-gated before any model call. Model output is schema-validated, evidence-verified, post-filtered, and converted into a deterministic agent brief.

## Why not Eve yet?

The MVP is one bounded request/response transformation. Eve becomes appropriate when inbound email, durable jobs, approval pauses, retries, or multi-step remediation are introduced.

## Data handling

No database. No raw request/response logs. Operational logs use a strict metadata allowlist. The production privacy statement must match the verified Gateway and provider retention behavior.
