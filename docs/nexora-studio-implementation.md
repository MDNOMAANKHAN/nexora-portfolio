# Nexora 2.0 — Studio, customer workspace and growth tools

## Product decisions

- Audience: customer self-service and Nexora internal staff.
- Customers may create websites, edit content and design, preview, save versions and submit work.
- Publishing: approval required. A customer cannot publish until an authorized Nexora reviewer approves the exact submitted version. Customers cannot approve or publish their own work.
- The public Nexora website and existing contact form, AI lead conversation, lead consent/persistence and WhatsApp notification endpoint remain separate and unchanged.
- This branch is a Preview implementation. Production rollout is deliberately gated on Access, isolated production storage, R2, WhatsApp verification and a full regression pass.

## Repository and hosting baseline

- Repository: `MDNOMAANKHAN/nexora-portfolio`.
- Production branch: `main`.
- Feature branch: `feature/nexora-studio-builder`.
- Cloudflare Pages project: `nexora-technologies`.
- Production branch currently serves the existing public website; no production deployment or production D1 migration is part of this change.
- Existing lead Preview D1: `nexora-leads-preview` / `cbadde06-4841-45be-9246-5788bbed620c`.
- Dedicated Studio Preview D1: `nexora-studio-preview` / `149b0f4d-81c2-406a-ae35-3f94a3301d58`.
- Production lead D1: `42d3eea4-885d-4a2f-a7ec-8212a082cc54`.
- Pages Preview has `DB` and `LEADS_DB` bound to the existing Preview lead DB, plus `STUDIO_DB` bound to the isolated Studio Preview DB. Production bindings were not changed.
- Workers AI is already bound to Pages Preview. Studio generation uses its own API module and does not change the public lead chatbot.

## Nexora 2.0 product scope

### Customer workspace — `/studio/`

- Customer self-service workspace backed by Cloudflare Access email one-time PIN.
- Guided business intake collects business name, industry, services/products, audience, website goal, feature requirements and a free-text brief.
- The server-side scope scanner recommends a static package at ₹10,000 or a dynamic package at ₹20,000. Ordering, booking, customer accounts, online payments, inventory, delivery tracking, admin dashboards and custom workflows classify as dynamic.
- Nexora AI generates three distinct design directions for the supplied business details. Customers preview the options and explicitly choose one before the editor and review submission are enabled.
- Generated documents remain structured, editable content. AI does not output executable HTML or JavaScript and never represents an unbuilt ordering/payment/booking workflow as functional.
- The static package is for up to five agreed information pages, responsive layouts, service/product presentation and contact/WhatsApp enquiry actions.
- The dynamic package is for up to five agreed pages plus one agreed core interactive workflow (for example, online ordering or appointments), basic staff management and database-backed records. Additional workflows and complex third-party integrations are separately scoped.
- Package classification and price are recalculated and stored on the server; the browser cannot lower the price by changing client-side fields.
- Multi-page structured website document with editable sections, copy, calls to action, page names and brand colour tokens.
- Live in-browser preview, save/reopen, version history and restore.
- Submit a selected template version for Nexora review and read Nexora feedback.
- Customer projects and private project data are restricted by server-side ownership checks.
- The scanner and template-selection screens display the package price but do not collect payment. An online checkout provider and credentials must be configured before Studio can collect payments.

### Nexora team workspace

- Review queue for submitted websites.
- Approve, request changes or reject with feedback.
- Exact-version approval: the reviewer decision is tied to the saved version ID; publishing rejects a different or newer version.
- Owner-controlled team roles and suspended-account handling.
- Lead command centre using only the existing Preview lead database.
- AI Sales Copilot for staff guidance and reply drafting; it does not send messages.
- Lead pipeline, internal notes, follow-up dates and business analytics.
- WhatsApp integration-readiness view. It reads Preview configuration state only; it does not send test or customer messages.

### Published customer websites

- Public renderer under `/sites/<slug>` and `/sites/<slug>/<page>`.
- Public routes return only projects whose server-side state is `published`.
- A Nexora owner can publish only after a reviewer approves the exact latest saved version; customers cannot self-publish.
- Site output is built from a validated structured document. AI output is treated as untrusted data; arbitrary generated HTML or JavaScript is never executed.
- Publishing is a dynamic Pages route using the already-deployed site runtime. It is recorded in the Studio deployment ledger; it is not a separate per-customer Pages project or an uploaded static build.

## Architecture and security

- Static site remains the existing Cloudflare Pages project. No new front-end framework is introduced.
- Studio API namespace: `/api/studio/*`; Nexora staff tools: `/api/nexora/*`.
- Authentication verifies the `Cf-Access-Jwt-Assertion` RS256 signature against Cloudflare Access JWKS and checks issuer, expiry and an allowlisted application audience.
- Set `STUDIO_ACCESS_AUD` to the comma-separated AUD values for the protected Studio UI, Studio API and Nexora staff API Access applications.
- The immutable Cloudflare Access subject is mapped to `studio_users.id`. The email must be present in the verified Access assertion.
- First-time users are provisioned as customers by default. Internal role assignment is server-controlled:
  - `STUDIO_OWNER_EMAILS`: comma-separated owner email addresses.
  - `STUDIO_REVIEWER_EMAILS`: comma-separated reviewer email addresses.
  - `STUDIO_STAFF_EMAILS`: comma-separated staff email addresses.
- Never accept role, owner ID or approval authority from browser JSON. A customer cannot access another customer's project or the lead command centre.
- The Nexora staff API separately requires a staff, reviewer or owner role before it reads `LEADS_DB`.
- Access verification fails closed when the Access assertion or required configuration is missing.
- The old CRM password/session scheme is not reused for Studio authentication. The starting repository did not contain a complete customer self-service identity flow, so this implementation uses Cloudflare Access rather than inventing a password/session system.

## Cloudflare Access activation — Preview only

Cloudflare Access was disabled when this implementation was prepared, and the Cloudflare Access API returned `access.api.error.not_enabled`. The app therefore does not claim to have live sign-in until this account-level switch is enabled.

1. In the Cloudflare dashboard, select the Nexora account and open **Zero Trust / Access**. Click **Enable Access** and finish the initial Zero Trust team setup.
2. In **Settings → Authentication**, enable **One-time PIN** as a login method.
3. Create self-hosted Access applications for the current Pages Preview host `feature-nexora-studio-builde.nexora-technologies-3ht.pages.dev`:
   - `/studio/*` — protects the customer/team workspace and its static assets.
   - `/api/studio/*` — protects Studio project and review APIs.
   - `/api/nexora/*` — protects internal CRM, analytics and Copilot APIs.
4. Attach an Allow policy to each application for authenticated identities. Customer self-service is enabled by allowing sign-in with the configured email PIN method; Nexora privileges are assigned separately by the server-side email allowlists above.
5. Copy the team domain and the AUD value shown by each Access application.
6. In **Workers & Pages → nexora-technologies → Settings → Variables and Secrets → Preview**, set:
   - `STUDIO_ACCESS_TEAM_DOMAIN`: the Access team domain (for example, `your-team.cloudflareaccess.com`).
   - `STUDIO_ACCESS_AUD`: the three Access application AUD values, separated by commas.
   - `STUDIO_OWNER_EMAILS`: the exact verified email address that should receive the initial owner role.
   - `STUDIO_REVIEWER_EMAILS` and `STUDIO_STAFF_EMAILS`: optional comma-separated internal email allowlists.
7. Trigger a new Preview deployment after saving Preview variables. Sign in through the Preview host and test with a customer email and the configured owner/reviewer email addresses.

Do not create a broad Access application over the production hostname at this stage. Protecting the production app and APIs requires a separate rollout with production Studio storage and a production security review.

## Storage and integration prerequisites

### D1

- The dedicated Studio D1 database is isolated from the existing lead databases and is bound to Pages Preview only.
- Migration `0005_studio_foundation.sql` created the isolated `studio_*` schema. It is applied and verified against the newly created, empty `nexora-studio-preview` database only; the database remains free of customer project data.
- Migration `0006_studio_review_versions.sql` adds `studio_reviews.version_id`, which binds each review decision to the exact saved version.
- Both migrations are applied and verified on `nexora-studio-preview` only.
- Neither Studio migration was applied to the Preview lead DB or Production DB.

### R2 media

- The Studio asset metadata table, upload API, private preview image route and public-published image route are implemented.
- Cloudflare R2 was not enabled on the account during this implementation, so uploads are deliberately inactive until the bucket binding exists.
- To activate media on Preview: enable R2, create a dedicated bucket named `nexora-studio-assets-preview`, then add an R2 bucket binding named `STUDIO_ASSETS` to Pages Preview only. Trigger a new Preview deployment after saving the binding.
- The uploader accepts JPEG, PNG and WebP files up to 5 MB and verifies the file signature. Private preview images require project ownership or staff access; public media is served only when its parent project is published. Do not reuse lead or production storage.

### WhatsApp

- Existing lead notification code, approved template handling and public chatbot were not modified.
- The Preview WhatsApp access token is not configured. The Nexora 2.0 panel reports readiness without sending messages.
- Follow-up reminders and project-update templates remain gated on a verified Meta sender, approved templates, Preview secrets and delivery testing. Never send real notifications during automated smoke tests.

## Release checklist

- [x] Dedicated Studio Preview D1 created and bound without changing the lead DB bindings.
- [x] Studio schema and exact-version review column applied to Studio Preview only.
- [x] Access JWT verification and fail-closed authentication code added.
- [x] Structured AI builder and public published-site renderer added.
- [x] Static/dynamic scope scanner, ₹10,000/₹20,000 package classification and AI-generated three-template selection added.
- [x] Customer ownership checks and reviewer/owner separation implemented in the API.
- [x] Staff lead, Copilot, analytics and WhatsApp readiness surfaces added.
- [ ] Enable Cloudflare Access and create the three Preview applications.
- [ ] Add Preview Access domain, AUD values and owner email allowlist.
- [ ] Enable R2 and bind `nexora-studio-assets-preview` as `STUDIO_ASSETS` in Preview before media uploads.
- [ ] Configure Preview WhatsApp token and test the approved template with an explicitly controlled test recipient.
- [ ] Apply migration `0007_website_scope_templates.sql` to the isolated Studio Preview D1 database.
- [ ] Run authenticated customer/staff acceptance tests and inspect the UI on desktop/mobile.
- [ ] Select and configure a payment provider (for example, a business payment gateway) before enabling in-Studio online collection; do not collect payment using an unverified link or account.
- [ ] Run the existing chatbot, contact form, consent/persistence, CRM and security regression checks.
- [ ] Provision a separate production Studio D1, apply reviewed migrations, set production Access protection and complete a production data/security review before any production rollout.

## Rollback

- Revert the Studio feature commit on the feature branch if Preview regressions occur.
- The additive Studio tables remain isolated in `nexora-studio-preview`; do not delete the database as part of a code rollback.
- Keep production branch, production databases, production secrets, WhatsApp sender and public contact/chat routes untouched until a separately approved release.
