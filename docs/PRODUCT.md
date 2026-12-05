# Product specification

## Promise

Turn a Meta-platform App Review rejection into an auditable resubmission plan in minutes.

The product is an independent diagnostic tool. It is not affiliated with Meta, is not legal advice, and cannot guarantee approval.

## MVP

- Paste-only rejection intake.
- WhatsApp Business, Messenger, and Ads/Marketing API tracks.
- Secret blocking and personal-data redaction before model processing.
- Evidence-backed diagnosis with source basis labels.
- Typed remediation actions, demo-video shot list, reviewer notes, and a safe agent brief.
- Static sample mode without model access.
- Stateless request processing; no case storage.

## Non-goals

Email forwarding, attachments/OCR, accounts, billing, case history, automated dashboard access, automatic resubmission, outcome training, and other app stores.

## Release criteria

- All CI checks pass.
- Injection fixtures cannot create disallowed agent actions.
- No submitted substring can enter application logs.
- Every reviewer-stated finding has verified evidence.
- Public production has WAF limits, spend limits, a verified retention statement, and a kill switch.
