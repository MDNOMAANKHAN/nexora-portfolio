# Nexora WhatsApp lead notifications

Nexora's active public enquiry flow uses the same-origin Cloudflare Pages Functions:

- `POST /api/chat` handles the AI assistant conversation.
- `POST /api/leads` validates consent and required fields, rate-limits submissions, stores the lead in D1, deduplicates retries, and then sends the configured WhatsApp template from the server.

The retired `/api/whatsapp-lead` endpoint and its unused guided-assistant frontend are removed. Do not recreate a browser-callable notification endpoint without the same validation, D1 rate limiting, idempotency, consent and abuse controls.

## Cloudflare Pages configuration

In Cloudflare Dashboard → Workers & Pages → **nexora-technologies** → Settings → Variables and Secrets, configure Preview first, test it, then configure Production separately.

### Encrypted secret

| Name | Value |
|---|---|
| `WHATSAPP_ACCESS_TOKEN` | A Meta access token with the required WhatsApp Business messaging permission. Keep it encrypted; never put it in browser JavaScript or commit it to Git. |

### Plain-text variables

| Name | Value |
|---|---|
| `WHATSAPP_PHONE_NUMBER_ID` | Phone Number ID of the WhatsApp API sender. |
| `WHATSAPP_RECIPIENT` | Notification recipient number, digits with country code. |
| `WHATSAPP_TO` | Legacy-compatible recipient variable; the active sender uses `WHATSAPP_RECIPIENT` first, then this fallback. |
| `WHATSAPP_TEMPLATE_NAME` | Approved template name, normally `nexora_new_lead`. |
| `WHATSAPP_TEMPLATE_LANGUAGE` | Exact language code configured for the approved template. Verify in WhatsApp Manager. |
| `WHATSAPP_API_VERSION` | Supported Graph API version configured for the Meta app. |

Set the D1 binding used by the Pages Function as `LEADS_DB` (preferred) or `DB`. Preview and Production should point to the intended Nexora leads database for each environment. The active handlers fail closed if the D1 rate-limit or lead-storage binding is unavailable.

Do not copy Preview credentials or test sender IDs into Production. Do not register or migrate a personal WhatsApp number until its Business app/coexistence eligibility has been confirmed.

## Local development

Use a local `.dev.vars` file for secrets and keep it out of Git. Never commit tokens, phone-number IDs, database credentials, or customer data. The active same-origin Pages Functions do not require the old `ALLOWED_ORIGINS` allow-list.

## Approved WhatsApp template mapping

The server-side sender uses the approved template parameters in this order:

1. Customer name
2. Customer phone
3. Business type / industry
4. Project type
5. Requirements and useful features
6. Timeframe
7. Generated lead reference

The template is sent to the configured Nexora notification recipient. It is not sent to the customer. The separate website WhatsApp link opens a customer-side draft for the visitor to review and send.

## Abuse prevention and operations

- The active `/api/chat` and `/api/leads` endpoints use D1-backed per-IP rate limits. The API rejects requests without a same-origin Origin header and requires JSON request bodies.
- The lead route validates consent, validates required fields, limits body size, and uses an idempotency key to prevent duplicate lead records and notification sends.
- Old rate-limit buckets are pruned opportunistically after 24 hours. This cleanup is best-effort and does not bypass active rate checks.
- CORS is not authentication. Origin validation is a browser request-integrity control; public endpoints still need abuse monitoring and Cloudflare edge protections.
- Consider enabling Cloudflare rate-limiting rules and Turnstile after configuring the site and server-side secrets. These require Cloudflare dashboard configuration and are not created by a repository-only code change.
- Rotate a token immediately if it was ever committed, pasted into client-side code, or shared in an insecure location.
- Never log Meta Authorization headers, access tokens, full enquiry bodies, or unredacted customer phone numbers.

## Current deployment note

This document describes repository-side configuration only. It does not prove that Preview and Production have identical secrets, D1 bindings, or Cloudflare account-level rate-limiting rules. Verify those settings in the Cloudflare dashboard before declaring the production controls fully configured.
