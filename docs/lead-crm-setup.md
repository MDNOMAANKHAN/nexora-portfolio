# Nexora Lead CRM setup

The CRM uses a dedicated administrator email/password login. Passwords are stored only as PBKDF2-SHA-256 hashes in D1; the browser never receives password hashes. Sessions are signed, HttpOnly, Secure, SameSite=Strict cookies with a 12-hour expiry.

## Admin entry point

- App URL: https://app.nexoratechnologies.website/
- Login email: `admin@gmail.com`
- Dashboard: `https://app.nexoratechnologies.website/dashboard`

## Cloudflare Pages secret

Set `CRM_SESSION_SECRET` as a **secret** environment variable in Cloudflare Pages > nexora-technologies > Settings > Variables and Secrets for both Preview and Production. Generate a 48-byte secret in PowerShell:

```powershell
node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"
```

Use a different random value for Preview and Production. Do not commit this value. Keep the secret configured; it signs and verifies administrator sessions.

The administrator password hash is provisioned directly in each D1 environment. No plaintext password or bootstrap password is stored in Pages variables.

Keep `LEADS_DB` bound to the intended D1 database in each environment. Production database ID is `42d3eea4-885d-4a2f-a7ec-8212a082cc54`. Preview must bind `LEADS_DB` to the Preview D1 database.

## Database migrations

Apply migrations in order after reviewing and testing against Preview:

```sh
npx wrangler d1 migrations apply nexora-client-leads --remote
```

CRM migrations:
- `0005_lead_crm.sql` adds lead pipeline, notes and follow-up fields.
- `0006_crm_password_auth.sql` creates the single-admin credential and login-throttle tables.

The Preview D1 database has migrations `0002` through `0006` applied and recorded. Production remains unchanged; apply the new CRM migrations to Production only after Preview validation.

## Password management

The dashboard includes a Change password action. It requires the current password and a new password of at least 12 characters. Passwords are salted and hashed with PBKDF2-SHA-256 (310,000 iterations). Changing the password revokes existing sessions; sign in again using the new password.

The administrator credential is environment-specific. A password change in Preview does not change the Production password. The same initial password is provisioned in both environments; change it after the Production deployment as well.

## Domain routing

The custom domain `app.nexoratechnologies.website` is attached to the existing Pages project. The Pages middleware routes the app hostname root to the private login page and `/dashboard` to the CRM, while leaving the public website hostname untouched.

## CRM API

- `POST /api/admin/login` — administrator sign-in.
- `GET /api/admin/session` — session status.
- `POST /api/admin/logout` — sign out.
- `PATCH /api/admin/password` — change password.
- `GET /api/admin/leads?page=1&status=all&q=` — authenticated, paginated lead listing.
- `PATCH /api/admin/leads` — authenticated update of stage, notes and follow-up date.

Supported stages: `new`, `contacted`, `qualified`, `proposal_sent`, `won`, `lost`.

All lead data endpoints require the signed admin session. No public endpoint exposes lead records.
