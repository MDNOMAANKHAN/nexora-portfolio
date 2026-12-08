# Nexora Lead CRM setup

The CRM uses its own administrator email/password login. Passwords are stored only as PBKDF2-SHA-256 hashes in D1; the browser never receives password hashes. Sessions are signed, HttpOnly, Secure, SameSite=Strict cookies with a 12-hour expiry.

## Admin entry point

- App URL: https://app.nexoratechnologies.website/
- Login email: `admin@gmail.com`
- Dashboard: `https://app.nexoratechnologies.website/dashboard`

## Cloudflare Pages secrets

Set the following as **secret** environment variables in Cloudflare Pages > nexora-technologies > Settings > Variables and Secrets for both Preview and Production:

- `CRM_INITIAL_PASSWORD`: the one-time bootstrap password supplied to the administrator.
- `CRM_SESSION_SECRET`: random secret of at least 32 characters used to sign sessions. Generate one in PowerShell with `node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"`.

Use the same initial password in Preview and Production. Use a different random session secret for Preview and Production. Do not commit either value.

The app initializes the administrator credential separately in each D1 environment on its first successful login. After testing Preview and changing the Preview password, remove `CRM_INITIAL_PASSWORD` from **Preview only**. Keep the Production bootstrap secret until the first successful Production login and password change, then remove it from **Production only**. D1 password hashes are environment-specific and do not synchronize.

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

The administrator credential is environment-specific. A password change in Preview does not change the Production password. Change it after the Production deployment as well.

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
