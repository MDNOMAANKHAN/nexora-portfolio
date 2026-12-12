# Nexora Studio implementation

## Product decisions

- Audience: both Nexora internal users and customer self-service.
- Publishing: approval required. A customer cannot approve or publish their own project.
- First priority: the website builder. Sales, CRM, WhatsApp automation and the client portal remain later phases.
- Existing public website, contact form, AI lead assistant and WhatsApp notification flow must remain unchanged.

## Repository and hosting baseline (2026-12-12)

- Repository: `MDNOMAANKHAN/nexora-portfolio`.
- Production branch: `main`.
- Cloudflare Pages project: `nexora-technologies`.
- Production deployment observed: `8877e310-277d-4640-af4a-9bcb634c14b3`, successful, built from `main` commit `def46ca1f12703803ba857a5f36a7ab7169555cc`.
- Existing lead Preview D1: `nexora-leads-preview` / `cbadde06-4841-45be-9246-5788bbed620c`.
- Dedicated Studio Preview D1: `nexora-studio-preview` / `149b0f4d-81c2-406a-ae35-3f94a3301d58` (created 2026-12-12; isolated from lead data).
- Production D1: `42d3eea4-885d-4a2f-a7ec-8212a082cc54`.
- Production currently has legacy CRM auth tables; Preview does not. Neither is assumed to be a complete Studio identity system.
- Pages has an AI binding in both environments. Existing AI endpoints have overlapping legacy implementations; Studio generation must use a new isolated module rather than modifying either lead assistant.

## Architecture boundaries

- Keep the current static website and its Pages Functions.
- Add Studio under a separate `/studio/` route and `/api/studio/*` namespace.
- Use a structured, validated website document (pages, sections, content and theme tokens). Never execute arbitrary AI-generated HTML or JavaScript.
- Store project metadata and version/review records in D1; store uploaded media in a dedicated R2 bucket.
- Use Workers AI only through a server-side generation endpoint with input limits and schema validation.
- Use isolated Studio storage. Do not add Studio tables to the existing lead databases by default.
- Every API must authenticate the caller, enforce role checks, and verify project ownership on the server.
- The publish endpoint must independently verify an approved review for the exact project version being published. UI state is not authorization.
- Do not expose lead records through Studio APIs.

## Initial additive schema

`cloudflare/migrations/0005_studio_foundation.sql` creates only `studio_*` tables and indexes. It does not alter, copy, or delete existing lead/CRM data. It has been applied and verified against the newly created, empty `nexora-studio-preview` database only. It has NOT been applied to either existing lead database or Production. The dedicated Studio D1 is not yet bound to Pages.

## Authentication gate

The current repository does not contain a complete customer self-service identity flow. Production D1 contains legacy CRM authentication tables, but Preview does not. Do not reuse the legacy CRM password/session design as customer authentication.

Before enabling Studio APIs, select and configure an identity provider that supports both customer sign-in and internal roles. Map the provider's immutable subject to `studio_users.id`; derive role from trusted server-side records/claims, never from request JSON. Until that is implemented and tested, Studio must not accept project writes or expose private project data.

## Delivery phases

1. Foundation: dedicated branch, schema, identity-provider integration, role/ownership middleware, isolated preview resources and tests.
2. Builder: onboarding, template catalog, structured AI generation, section editor, responsive preview, save/reopen and version restore.
3. Review/publish: customer submission, internal review, revision loop, approval-bound deployment and rollback.
4. Expansion: AI sales agent, business command center, WhatsApp workflows, client portal and analytics.

## Release and rollback rules

- Work on `feature/nexora-studio-builder`; do not commit Studio work to `main`.
- Preview must use the dedicated Studio D1 database and a dedicated R2 bucket, not either lead database. R2 is currently not enabled on the Cloudflare account; bucket creation is blocked until R2 is enabled in the dashboard.
- Keep schema migration unapplied until the dedicated database exists and backup/restore is verified.
- Run existing syntax, AI hardening, security, site quality and redesign smoke tests unchanged.
- Verify the homepage, navigation, contact form, lead consent/persistence, chatbot and WhatsApp notification flow before merge.
- No production deploy, production migration, secret changes or real WhatsApp notification is part of this foundation commit.
