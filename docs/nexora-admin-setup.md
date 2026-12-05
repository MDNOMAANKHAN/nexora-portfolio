# Nexora Admin setup — preview only

This branch adds Cloudflare Pages Functions and a D1 lead inbox. It does not deploy or change production.

## Included
- Private /admin/ dashboard with Google OAuth.
- Access restricted to one configured ADMIN_EMAIL.
- Server-side token audience, issuer, expiry and verified-email checks.
- Signed eight-hour HttpOnly, Secure, SameSite=Lax session cookie.
- D1 lead inbox and status updates.
- Public enquiry API with validation and a basic per-keyed-IP-hash throttle.
- Website form stores the enquiry before opening the WhatsApp draft.

## Configure a Cloudflare Pages preview
1. Create a D1 database and apply migrations/0001_nexora_admin.sql.
2. Add a Pages D1 binding named DB pointing to that database.
3. Add preview variables/secrets: GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, ADMIN_EMAIL, SESSION_SECRET. Generate SESSION_SECRET with at least 32 random bytes. Keep secrets server-side.
4. Create a Google OAuth 2.0 Web application client. Add redirect URI https://YOUR-PREVIEW-HOST/api/admin/auth/callback.
5. Configure production credentials and callback only after explicit production approval.

## Routes
/admin/ dashboard; /api/admin/auth/google; /api/admin/auth/callback; /api/admin/session; /api/admin/logout; /api/admin/leads; /api/leads.

## Hosting caveat
These endpoints are Cloudflare Pages Functions and require a Cloudflare Pages deployment with Functions enabled and D1 bound. The repository also has Vercel configuration; verify the active preview host before testing. Vercel static hosting alone will not execute these Pages Functions.

## Production hardening still required
Add Turnstile verification and a distributed rate limiter; retain the keyed IP hash only as long as the associated enquiry record is retained, then delete or anonymise it; add audit logs and D1 backups. This initial dashboard manages enquiries only, not payments or financial data.