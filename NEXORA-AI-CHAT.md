# Nexora AI Chat Assistant

The homepage chat widget uses Cloudflare Pages Functions for AI responses and lead capture.

## Files

- `functions/api/chat.js` — server-side Workers AI call, input validation, same-origin check and lightweight per-isolate throttling.
- `functions/api/lead.js` — validates consented enquiries, saves them to D1 and sends a WhatsApp template notification to the Nexora owner when configured.
- `ai-chat.js` — widget interactions, common questions, service shortcuts, guided project-enquiry capture and WhatsApp handoff.
- `ai-chat.css` — isolated widget styles.
- `_routes.json` — routes the chat and lead API requests through Pages Functions.
- `index.html` — loads the widget without replacing the existing website design.

## Cloudflare Pages configuration

The Pages project needs these bindings in both **Preview** and **Production**:

- Workers AI binding: `AI`
- D1 database binding: `LEADS_DB`

Redeploy after changing bindings or secrets.

The chat Function currently uses `@cf/meta/llama-3.1-8b-instruct-fast`. No provider API key is placed in browser code or committed to the repository.

## Guided project enquiry and lead storage

Visitors can select **Prepare a project enquiry** in the chat. The assistant collects:
- Visitor name
- Reachable phone number (8–15 digits; country code accepted)
- Business name
- Project type
- Business goals and requested features
- Preferred timeframe
- Explicit permission to store the details and contact the visitor

After the visitor answers **Yes** to the contact-permission question, the Pages Function at `/api/lead` validates and saves the structured enquiry in Cloudflare D1 (`LEADS_DB`). The browser does not get a lead-list/read endpoint. Visitors can also choose to continue to WhatsApp and review/send a message themselves.

## WhatsApp owner notifications

After D1 successfully stores a consented enquiry, the same server-side Function can send a WhatsApp template notification to the Nexora owner. Notification credentials are read only from Cloudflare Pages environment variables/secrets; they are never sent to the browser or committed to GitHub.

Configure these values in Cloudflare Dashboard → **Workers & Pages** → **nexora-technologies** → **Settings** → **Variables and Secrets**. Add them to both Preview and Production:

| Variable | Type | Value |
|---|---|---|
| `WHATSAPP_ACCESS_TOKEN` | Secret | Permanent/system-user access token with WhatsApp messaging permission |
| `WHATSAPP_PHONE_NUMBER_ID` | Variable | Phone Number ID of the WhatsApp Business Platform sender |
| `WHATSAPP_TO` | Variable | Nexora owner's destination number in international digits, e.g. `9173304540` is **not** the right format; use the complete country code + number, e.g. `917330804540` |
| `WHATSAPP_TEMPLATE_NAME` | Variable | `nexora_new_lead` |
| `WHATSAPP_TEMPLATE_LANGUAGE` | Variable | `en` |
| `WHATSAPP_GRAPH_API_VERSION` | Variable | `v27.0` |

Create and get approval for a WhatsApp message template in WhatsApp Manager with:
- Name: `nexora_new_lead`
- Language: English (`en`)
- Category: Utility (Meta decides the final category)
- Body:

```text
New Nexora website lead

Name: {{1}}
Phone: {{2}}
Business: {{3}}
Project: {{4}}
Requirements: {{5}}
Timeline: {{6}}
Lead reference: {{7}}
```

The template must contain seven text parameters in that exact order. Use realistic sample values when submitting it for approval. The Cloud API sends this approved template to the owner number configured in `WHATSAPP_TO`. Meta requires an eligible WhatsApp Business Platform account, a registered sender number, the required messaging permission and an approved template for business-initiated notifications. Follow Meta's opt-in and messaging policies for the recipient number.

The notification is attempted only after the lead is safely inserted into D1. If WhatsApp is not configured or Meta rejects/fails the send, the enquiry remains saved in D1; the API logs a server-side diagnostic without exposing credentials or provider details to the visitor. A successful API response confirms acceptance by Meta, not guaranteed delivery to the handset.

### Accessing client enquiries

1. Open Cloudflare Dashboard → **Storage & databases** → **D1 SQL Database**.
2. Open **nexora-client-leads**.
3. Open **Console** and run:

```sql
SELECT id, created_at, name, phone, business_name, project_type, goals, timeframe
FROM leads
ORDER BY created_at DESC;
```

4. Keep access to the Cloudflare account restricted to you and trusted staff. Do not publish database credentials or add a public endpoint to list leads.

Only enquiries with explicit contact permission are stored. The example phone number in the chat prompt is illustrative; visitors should enter their own reachable number.

## Preview test checklist

1. Open the branch's latest Cloudflare Pages Preview deployment.
2. Confirm the existing homepage layout and floating WhatsApp button remain unchanged.
3. Open **Ask Nexora AI** and try a common question and each service shortcut.
4. Select **Prepare a project enquiry** and complete the guided prompts.
5. Give contact permission and submit a clearly labelled test enquiry only after confirming the configured destination is your own WhatsApp number.
6. Confirm the lead appears in D1 and the approved WhatsApp template arrives at the owner number.
7. Test an empty message, invalid phone number and a submission without consent.
8. Check the browser console and Pages Function logs for errors.
9. Test the chat on a mobile viewport.

## Operational notes

The in-memory rate limiter is a lightweight abuse guard, not a globally consistent quota. For sustained public traffic, add a Cloudflare rate-limiting rule or a Durable Object-backed limiter. Review Workers AI and WhatsApp Business Platform usage/pricing before promoting the feature to production.
