# Nexora Admin setup — preview only

This branch adds Cloudflare Pages Functions and a D1 lead inbox. It does not deploy or change production.

## Included
- Private /admin/ dashboard with Google OAuth.
- Access restricted to one configured ADMIN_EMAIL.
- Server-side token audience, issuer, expiry and verified-email checks.
- Signed eight-hour HttpOnly, Secure, SameSite=Lax session cookie.
- D1 lead inbox and status updates.
- Public enquiry API with validation and a basic per-keyed-IP-hash throttle.
- AI sales assistant through a Cloudflare Workers AI binding named AI.
- Guided eight-field quote flow with consent, D1 storage and a customer-controlled WhatsApp draft.
- Website form stores the enquiry before opening the WhatsApp draft.

## Configure a Cloudflare Pages preview
1. Use a dedicated PREVIEW D1 database. Apply migrations/0001_nexora_admin.sql, then migrations/0002_lead_inbox_and_chat_limits.sql. The existing nexora-leads database currently has the original chatbot columns; do not apply the old INTEGER-id migration from earlier drafts.
2. Add a Pages D1 binding named DB pointing to that preview database.
3. Add a Pages Workers AI binding named AI in the Preview environment. Workers AI usage may incur account usage charges.
4. Add preview variables/secrets: GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, ADMIN_EMAIL, SESSION_SECRET. Generate SESSION_SECRET with at least 32 random bytes. Keep secrets server-side.
5. Create a Google OAuth 2.0 Web application client. Add redirect URI https://YOUR-PREVIEW-HOST/api/admin/auth/callback.
6. Configure production credentials and callback only after explicit production approval.

WhatsApp note: the site creates a customer-controlled WhatsApp draft after a successful lead save. It does not send an automatic server-side WhatsApp notification; that requires an approved WhatsApp Business Platform provider and credentials.

## Routes
/admin/ dashboard; /api/admin/auth/google; /api/admin/auth/callback; /api/admin/session; /api/admin/logout; /api/admin/leads; /api/leads; /api/chat.

## Hosting caveat
These endpoints are Cloudflare Pages Functions and require a Cloudflare Pages deployment with Functions enabled, D1 bound as DB, and Workers AI bound as AI in the Preview environment. The repository also has Vercel configuration; verify the active preview host before testing. Vercel static hosting alone will not execute these Pages Functions.

## Production hardening still required
Add Turnstile verification and a distributed rate limiter; retain the keyed IP hash only as long as the associated enquiry record is retained, then delete or anonymise it; add audit logs and D1 backups. This initial dashboard manages enquiries only, not payments or financial data.