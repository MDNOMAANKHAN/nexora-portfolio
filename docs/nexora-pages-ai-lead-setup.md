# Nexora AI assistant on Cloudflare Pages

The website uses same-origin Pages Functions at `/api/chat` and `/api/leads`. They use the existing Pages AI binding and D1 binding; no separate Worker hostname is required.

## Bindings
- Workers & Pages → nexora-technologies → Settings → Functions → AI binding named `AI`.
- D1 binding named `LEADS_DB` in Production. Preview may use `DB`; the code accepts either name.
- Existing WhatsApp variables are read without changing names: `WHATSAPP_ACCESS_TOKEN` (encrypted secret), `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_RECIPIENT`, `WHATSAPP_TEMPLATE_NAME`, `WHATSAPP_TEMPLATE_LANGUAGE`, and `WHATSAPP_API_VERSION`.

## Preview isolation

Cloudflare Preview uses the separate D1 database `nexora-leads-preview` (UUID `cbadde06-4841-45be-9246-5788bbed620c`). Production remains attached to the existing database. The Preview WhatsApp access-token variable is currently empty; add it as an encrypted Preview secret before testing message delivery.

## Database migration
The live D1 database has the original columns `business_name`, `project_type`, `goals`, and `timeframe` as required fields. The new API writes both those compatibility columns and the new normalized columns. Apply `cloudflare/migrations/0003_pages_ai_legacy_leads.sql` once to the target database before enabling lead submissions. It is additive and does not update or delete existing rows. Back up D1 before applying it.

For safe preview testing, use a separate preview D1 database. Do not point Preview at the Production database when testing consented lead submissions.

## WhatsApp template
The notification function reuses the existing approved template configuration and seven parameter mapping already documented in `WHATSAPP_SETUP.md`: name, phone, business, project type, requirements, timeframe and generated lead reference. Requirements include the visitor's stated requirement, budget and features. It sends to the configured business recipient, not to the visitor.

The API saves only after explicit consent. A stable browser idempotency key prevents duplicate lead rows. WhatsApp notification states are `pending`, `sending`, `sent`, `failed`, or `not_configured`; a repeat request with the same key can retry a failed/unconfigured notification without creating another lead.

## Security and limits
- Same-origin requests only.
- D1-backed rate limits: 60 chat requests per IP/minute; 8 lead submissions per IP/10 minutes. IP addresses are SHA-256 hashed before storage.
- Request bodies are capped at 12 KB.
- No customer lead data is stored before the explicit consent action.
- No public lead-list or admin endpoint is created by this change. Add an authenticated admin surface (for example Cloudflare Access) separately before exposing customer data.
