# Nexora AI conversational lead assistant and hardening

This change is based on the existing Nexora AI Worker and chatbot, but is proposed directly against `main` so unrelated branch history is not imported. It preserves the existing AI model, eight D1 lead fields, WhatsApp notification function, sender configuration and destination.

## Preserve the existing WhatsApp integration

The Worker continues to use the existing secrets:
- `WHATSAPP_ACCESS_TOKEN`
- `WHATSAPP_PHONE_NUMBER_ID`
- `WHATSAPP_TO`
- Optional `WHATSAPP_API_VERSION`

Do not replace or rotate these values as part of this change. Keep `WHATSAPP_TO` set to the currently working personal destination. Secrets are not stored in Git and are not changed by this PR.

## Required deployment order

1. Back up the existing D1 database.
2. Apply `cloudflare/migrations/0002_ai_hardening.sql` to the same `nexora-leads` D1 database.
3. Confirm the `idempotency_key` column/index and `api_rate_limits` table exist.
4. Add the exact staging/preview website origin to the Worker CORS allowlist (never use a wildcard), then deploy the updated Worker to a staging/preview service with the same AI and D1 bindings and existing WhatsApp secrets.
5. Test a chat request and a controlled test lead. Confirm the WhatsApp notification arrives at the existing personal destination.
6. Only then deploy to the currently active Worker service.

Do not deploy this branch before applying the D1 migration. The Worker returns a temporary protection error if the rate-limit table is missing rather than silently disabling protection.

## Conversational experience

- Visitors start with an open-ended message and may share project details in any order, including several details in one message.
- The assistant extracts the eight existing lead fields in the background and carries known values between turns.
- It asks one relevant missing question at a time, avoids repeating known details, accepts corrections and handles “not decided yet” for budget or timeline.
- It asks for a contact number naturally after understanding the project; there is no separate phone-number input form in the chat.
- It shows a review summary and requires an explicit consent checkbox and submit action before D1 persistence and WhatsApp notification.
- The existing website contact form remains unchanged and separate from the AI chat.

## Changes

- Exact CORS allowlist; removes broad Pages wildcard matching.
- Origin validation runs before preflight handling. CORS is not authentication.
- Request body size is checked in UTF-8 bytes.
- D1-backed rate limiting: 60 chat requests per IP per minute and 8 lead submissions per IP per 10 minutes. IPs are SHA-256 hashed before storage. Shared networks may share an IP.
- Lead submission idempotency: the browser reuses one UUID across retries, and D1's unique index prevents duplicate lead rows for the same submission.
- Existing WhatsApp send function and destination configuration are preserved byte-for-byte; no secret values are read or changed.

## Not included yet

A lead-management dashboard should only be added behind authenticated admin access (for example, Cloudflare Access). Do not expose a public endpoint listing customer phone numbers. Reliable asynchronous WhatsApp retries should use a durable outbox/Queue and be implemented separately.


## Safety boundary

This PR only prepares code and documentation. Do not apply the D1 migration, deploy the Worker, change secrets, or send a real WhatsApp test notification until the owner explicitly approves the production change and the staging test destination. A successful Pages preview does not deploy the Worker.
