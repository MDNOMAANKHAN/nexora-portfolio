# Nexora AI Chat Assistant

The homepage chat widget uses the Cloudflare Pages Function at `/api/chat`.

## Files

- `functions/api/chat.js` — server-side Workers AI call, input validation, origin check and basic per-isolate throttling.
- `ai-chat.js` — widget interactions, common questions, service shortcuts and WhatsApp handoff.
- `ai-chat.css` — isolated widget styles.
- `_routes.json` — invokes Pages Functions only for `/api/chat`, keeping static page requests on the static asset path.
- `index.html` — loads the widget without replacing the existing website design.

## Cloudflare Pages configuration

The Pages project must have a Workers AI binding named `AI` in both **Preview** and **Production** environments. Redeploy after changing bindings.

The Function currently uses `@cf/meta/llama-3.1-8b-instruct`. No provider API key is placed in browser code or committed to the repository.

## Preview test checklist

1. Open the branch's Cloudflare Pages preview URL.
2. Confirm the existing homepage layout and floating WhatsApp button remain unchanged.
3. Open **Ask Nexora AI** and try a common question.
4. Try each service shortcut: business website, custom web application, booking system and redesign.
5. Send a custom question and confirm the reply is generated.
6. Click **Continue on WhatsApp** and confirm the chat transcript is prefilled for review; it must not send automatically.
7. Test an empty message and a long message.
8. Check the browser console and Pages Function logs for errors.

## Operational notes

The in-memory rate limiter is a lightweight abuse guard, not a globally consistent quota. For sustained public traffic, add a Cloudflare rate-limiting rule or a Durable Object-backed limiter. Review Workers AI usage and pricing before promoting the feature to production.
