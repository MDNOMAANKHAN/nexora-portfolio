# Nexora Lead CRM setup

The CRM is deliberately fail-closed. The static admin page may load publicly, but every data API request requires a valid Cloudflare Access JWT, a matching Access application audience, and an email in the server-side allowlist.

## 1. Apply the additive D1 migration

Run the following against the **production** D1 database only after reviewing the migration and testing it against the Pages preview database:

```sh
npx wrangler d1 migrations apply nexora-client-leads --remote
```

The migration is `cloudflare/migrations/0005_lead_crm.sql`. It only adds CRM columns and indexes; it does not delete or rewrite existing lead records.

## 2. Protect the CRM route with Cloudflare Access

In Cloudflare Zero Trust, create a self-hosted application for:

- Domain: `nexoratechnologies.website`
- Path: `/admin/leads*`
- Policy: Allow only the intended administrator identity (use a one-time PIN or your configured identity provider).
- Do not create an Everyone allow policy.

Also protect `/api/admin/leads*` with the same Access policy. The Worker independently verifies the JWT and checks the email allowlist.

Copy the Access application's AUD (Application Audience) tag and your team domain, for example `your-team.cloudflareaccess.com`.

## 3. Configure Pages environment variables

Set these in Cloudflare Pages > nexora-technologies > Settings > Variables and Secrets, for both Preview and Production:

- `CF_ACCESS_TEAM_DOMAIN`: team domain only, e.g. `your-team.cloudflareaccess.com`
- `CF_ACCESS_AUD`: the Access application AUD tag for the CRM application
- `CRM_ADMIN_EMAILS`: comma-separated exact administrator email addresses

Use the same Access application/audience for both the CRM page and its API. If Preview has a separate Access application, configure its audience in the Preview environment separately. Do not put these values in browser JavaScript.

## 4. Verify before enabling production

1. Confirm the D1 binding is `LEADS_DB` in both Pages environments.
2. Confirm the Access application protects both `/admin/leads*` and `/api/admin/leads*`.
3. Confirm an authorized admin can list leads and update status, notes and follow-up date.
4. Confirm an unauthenticated request returns 401 and a signed-in but non-allowlisted email returns 401.
5. Confirm existing lead submissions still work and WhatsApp notifications are unchanged.

## API

- `GET /api/admin/leads?page=1&status=all&q=` — authenticated, paginated lead listing.
- `PATCH /api/admin/leads` — authenticated update of `status`, `notes`, and `followUpAt`.

Supported stages: `new`, `contacted`, `qualified`, `proposal_sent`, `won`, `lost`.

No public endpoint exposes lead records. API responses are marked `no-store`.
