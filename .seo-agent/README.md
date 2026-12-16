# Site SEO Agent (adapted from DigiHold/seo-agent-pack)

This directory adapts the evidence-first workflow from [DigiHold/seo-agent-pack](https://github.com/DigiHold/seo-agent-pack) under its MIT license. It is deliberately not a blind copy of the original Claude-specific installer or local Mac/Telegram setup.

## What is included
- `site-profile.json`: site-specific positioning and SEO safety rules.
- `prompts/weekly-review.md`: keyword selection, SERP review, GSC analysis, editorial quality and human approval process.
- `scripts/audit.mjs`: dependency-free, read-only sitemap crawler that checks sampled pages for HTTP errors, titles, descriptions, canonicals, H1s, missing image alt attributes and unexpected noindex directives.
- `.github/workflows/weekly-seo-agent.yml`: weekly and manual GitHub Actions workflow. Reports are uploaded as artifacts and are not committed to the repository.

## Run locally
```bash
SEO_MAX_PAGES=50 node .seo-agent/scripts/audit.mjs
```
The script uses Node.js 20+ and writes JSON/Markdown reports to `seo-agent-reports/`.

## What is intentionally not automated
- Google Search Console API credentials are not stored here. Use the connected Windsor.ai Search Console source during the agent review, or provide a sanitized GSC export.
- No paid keyword/SERP/backlink API is configured.
- No LLM API key is configured; the prompt is an operating playbook for the connected coding/research agent.
- No article is auto-generated, published, submitted or deployed by the GitHub workflow.
- No backlinks are purchased and no outreach is sent.

## Review cadence
The GitHub Action runs a technical sitemap audit every Monday at 05:00 UTC and can also be run manually. The broader GSC + live SERP + content review follows `prompts/weekly-review.md`.

## Safety
Read-only network requests; same-origin sitemap/page scope; maximum 100 URLs; concurrency capped at five; no secrets required. Keep all future SEO code changes on a dedicated branch and submit a pull request. Never merge or deploy without human approval.
