# Nexora Technologies — Modernisation 2027

This branch introduces a parallel TypeScript/React frontend and Rust/Axum API foundation. The current production site remains intact at the repository root while routes and integrations are migrated and verified.

## Architecture

- `apps/web`: React + TypeScript + Vite 8 + Tailwind CSS 4.
- `apps/api`: Rust + Axum + Tokio + Serde; health endpoint first.
- Existing static pages, Cloudflare Pages Functions, D1/Workers AI chatbot, WhatsApp enquiry flow, legal pages, metadata, sitemap and robots rules remain in place during the transition.

## Why a parallel migration

The current site is a static HTML/CSS/JavaScript application with Cloudflare Pages Functions. Replacing the root site in one commit would risk SEO, indexed URLs, the chatbot and lead journey. The new app is therefore isolated until parity is achieved.

## Migration gates

1. Reproduce all existing public routes and page-specific SEO metadata.
2. Verify the chatbot API contract and migrate it only after functional parity tests.
3. Implement durable lead storage, consent handling, retention and deletion workflows before accepting leads through Rust.
4. Configure production secrets, CORS allow-list, database migrations, backups, rate limits and monitoring.
5. Run typecheck, frontend build, Rust tests, accessibility checks, route checks and end-to-end tests.
6. Switch hosting/API routing only after staging verification and rollback preparation.

## Local development

Frontend: `npm install`, then `npm run dev --workspace @nexora/web`.

Backend: `cd apps/api && cargo run`. The API listens on `127.0.0.1:8080` by default.

The Rust API currently exposes a health endpoint only. It does not yet replace the existing chatbot or accept/store customer enquiries. Do not point the live enquiry flow at it until the persistence and privacy work is complete.
