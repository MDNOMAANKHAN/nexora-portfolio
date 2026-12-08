# Nexora AI hardening deployment notes

This follow-up is based on `feature/nexora-ai-chatbot`. It preserves the existing AI model, conversation flow, D1 lead fields, and WhatsApp notification function.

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
4. Deploy the updated Worker to a staging/preview service first, with the same AI and D1 bindings and existing WhatsApp secrets.
5. Test a chat request and a controlled test lead. Confirm the WhatsApp notification arrives at the existing personal destination.
6. Only then deploy to the currently active Worker service.

Do not deploy this branch before applying the D1 migration. The Worker returns a temporary protection error if the rate-limit table is missing rather than silently disabling protection.

## Changes

- Exact CORS allowlist; removes broad Pages wildcard matching.
- Origin validation runs before preflight handling. CORS is not authentication.
- Request body size is checked in UTF-8 bytes.
- D1-backed rate limiting: 60 chat requests per IP per minute and 8 lead submissions per IP per 10 minutes. IPs are SHA-256 hashed before storage. Shared networks may share an IP.
- Lead submission idempotency: the browser reuses one UUID across retries, and D1's unique index prevents duplicate lead rows for the same submission.
- Existing WhatsApp send function and destination configuration are preserved.

## Not included yet

A lead-management dashboard should only be added behind authenticated admin access (for example, Cloudflare Access). Do not expose a public endpoint listing customer phone numbers. Reliable asynchronous WhatsApp retries should use a durable outbox/Queue and be implemented separately.
