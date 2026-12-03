# Nexora AI Chat Assistant

The homepage chat widget uses the Cloudflare Pages Function at `/api/chat`.

## Files

- `functions/api/chat.js` — server-side Workers AI call, input validation, same-origin check and lightweight per-isolate throttling.
- `ai-chat.js` — widget interactions, common questions, service shortcuts, guided project-enquiry capture and WhatsApp handoff.
- `ai-chat.css` — isolated widget styles.
- `_routes.json` — invokes Pages Functions only for `/api/chat`, keeping static page requests on the static asset path.
- `index.html` — loads the widget without replacing the existing website design.

## Cloudflare Pages configuration

The Pages project must have a Workers AI binding named `AI` in both **Preview** and **Production** environments. Redeploy after changing bindings.

The Function currently uses `@cf/meta/llama-3.1-8b-instruct-fast`. No provider API key is placed in browser code or committed to the repository.

## Guided project enquiry

Visitors can select **Prepare a project enquiry** in the chat. The assistant collects:
- Visitor name
- Reachable phone number (8–15 digits; country code accepted)
- Business name
- Project type
- Business goals and requested features
- Preferred timeframe
- Explicit permission to store the details and contact the visitor

After the visitor answers **Yes** to the contact-permission question, the Pages Function at `/api/lead` validates and saves the structured enquiry in Cloudflare D1 (`LEADS_DB`). The browser does not get a lead-list/read endpoint. Visitors can also choose to continue to WhatsApp and review/send a message themselves.

### Accessing client enquiries
1. Open Cloudflare Dashboard → **Storage & databases** → **D1 SQL Database**.
2. Open **nexora-client-leads**.
3. Open **Console** and run:
   `SELECT id, created_at, name, phone, business_name, project_type, goals, timeframe FROM leads ORDER BY created_at DESC;`
4. Keep access to the Cloudflare account restricted to you and trusted staff. Do not publish database credentials or add a public endpoint to list leads.

Only enquiries with explicit contact permission are stored. The example number in the chat prompt is illustrative; visitors should enter their own reachable number. The feature stores contact and project details so the Nexora team can follow up.

## Preview test checklist

1. Open the branch's latest Cloudflare Pages Preview deployment.
2. Confirm the existing homepage layout and floating WhatsApp button remain unchanged.
3. Open **Ask Nexora AI** and try a common question.
4. Try each service shortcut: business website, custom web application, booking system and redesign.
5. Select **Prepare a project enquiry** and complete all five prompts.
6. Confirm the WhatsApp draft contains the five enquiry answers and chat summary; do not send unless you intend to contact Nexora.
7. Test an empty message and a long message.
8. Check the browser console and Pages Function logs for errors.
9. Test the chat on a mobile viewport.

## Operational notes

The in-memory rate limiter is a lightweight abuse guard, not a globally consistent quota. For sustained public traffic, add a Cloudflare rate-limiting rule or a Durable Object-backed limiter. Review Workers AI usage and pricing before promoting the feature to production.
