# Threat model

## Assets

Customer rejection text, credentials that may be pasted accidentally, model spend, report integrity, and downstream coding-agent safety.

## Trust boundaries

1. Browser input is untrusted.
2. API request is untrusted.
3. Model output is untrusted.
4. Evidence copied into an agent brief remains untrusted.

## Primary threats and controls

- Secret disclosure: server-side hard blocking, stable PII placeholders, no body logging.
- Prompt injection: input boundary, control-character stripping, typed action enum, post-filter, inert evidence fences.
- Agent-command smuggling: no shell/package/env actions, URL allowlist, deterministic brief.
- Hallucinated evidence: normalized exact-substring verification with minimum length.
- Cost abuse: relevance gate, WAF per-IP/global rules, BotID, token/time caps, spend ceiling, kill switch.
- XSS: React escaping, no raw HTML or dangerouslySetInnerHTML.
- Cross-user leakage: stateless processing and no cacheable report response.

## Release sign-off

Production remains sample-only until WAF, spend cap, provider retention, golden evals, and a real-model smoke test are verified.
