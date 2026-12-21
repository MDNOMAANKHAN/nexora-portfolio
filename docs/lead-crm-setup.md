# Nexora Lead CRM setup

The CRM reads the same D1 records created by the public AI enquiry flow and stores pipeline stage, internal notes and next follow-up date.

## URLs

- Login: https://app.nexoratechnologies.website/
- Dashboard: https://app.nexoratechnologies.website/dashboard
- Login email: admin@gmail.com

The hostname must be attached to the same Cloudflare Pages project before these URLs work. Middleware maps the hostname root to the private login and /dashboard to the lead workspace.

## Cloudflare Pages variables and secrets

Configure these for Preview first, then Production after validation:

- D1 binding LEADS_DB (or existing DB) pointing to the same database used by /api/leads.
- Secret CRM_SESSION_SECRET: random value with at least 32 characters; use different values for Preview and Production.
- Secret CRM_INITIAL_PASSWORD: one-time bootstrap password. Remove it after the first successful sign-in and password change.

Passwords are stored as salted PBKDF2-SHA-256 hashes (210,000 iterations). Sessions are signed HttpOnly, Secure, SameSite=Strict cookies and expire after 12 hours. Login attempts are throttled.

## Database

Review cloudflare/manual/2026-12-lead-pipeline.sql against the actual Preview schema before running it. It is tailored to the legacy leads table shape currently used by the Nexora chatbot and adds missing compatibility columns plus CRM fields. Apply it to a separate Preview D1 database first. Do not run it against Production until the Preview chatbot can create a lead, WhatsApp notification status is recorded, and the CRM can read/update that same lead.

The SQL uses ALTER TABLE ADD COLUMN and is a one-time upgrade, not an idempotent migration. Do not run it twice. Back up/export the database before applying it.

## Pipeline

Stages: New → Contacted → Qualified → Proposal sent → Won / Lost. Each lead can have internal notes and a follow-up date. The CRM shows WhatsApp notification status and errors so an unnotified lead is not mistaken for a successful notification.

## Acceptance checks

1. Submit a test enquiry in Preview.
2. Confirm the row exists in Preview D1 with its idempotency key and notification status.
3. Confirm Meta accepted the approved template and the intended Nexora recipient received it.
4. Sign into the CRM and confirm the same lead appears.
5. Change its stage, save a note and set a follow-up date; refresh and verify persistence.
6. Confirm unauthenticated API requests return 401 and logout revokes the session.
7. Only then plan the Production migration and deployment.

Never put the initial password, session secret, Meta access token or customer phone numbers in Git.
