# Nexora Rust API

Axum/Tokio service foundation. The first milestone intentionally exposes only `GET /health`.

## Run

```bash
cp .env.example .env
set -a && . ./.env && set +a
cargo run
```

Then request `http://127.0.0.1:8080/health`.

## Not migrated yet

The production Cloudflare Pages Functions chatbot, D1/Workers AI integration and enquiry/WhatsApp flow remain authoritative. No lead endpoint is exposed until durable storage, consent, retention/deletion, validation, abuse controls and parity tests are implemented.
