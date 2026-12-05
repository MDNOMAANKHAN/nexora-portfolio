# Nexora AI chatbot setup

The website is a static Cloudflare Pages site. The chatbot uses Pages Functions at `/api/chat` and `/api/leads`, Cloudflare Workers AI, and D1. Existing page styles and sections are not redesigned.

## Cloudflare setup required

1. Create a D1 database named `nexora-leads` in the same Cloudflare account as the Pages project.
2. Replace `REPLACE_WITH_CLOUDFLARE_D1_DATABASE_ID` in `wrangler.toml` with its database ID.
3. Apply `migrations/0001_create_leads.sql` using `wrangler d1 migrations apply nexora-leads --remote`.
4. Ensure Workers AI is enabled for the account and the Pages project has the `AI` binding (configured in `wrangler.toml`).
5. Add these Pages project secrets/variables before testing production:
   - `WHATSAPP_TOKEN`: Meta WhatsApp Cloud API permanent/system-user access token.
   - `WHATSAPP_PHONE_NUMBER_ID`: WhatsApp Cloud API phone-number ID for the sender.
   - `WHATSAPP_TO`: destination business owner's number in international digits, without plus sign.
6. Deploy a preview branch and test the chat, AI response, all eight fields, invalid phone, consent requirement, D1 row, and WhatsApp delivery.

## Important WhatsApp note

A `wa.me` click-to-chat link only opens a user-composed message; it cannot silently notify the business. Automated notification requires an approved WhatsApp Business Platform / Cloud API sender and credentials. The lead is stored first; WhatsApp delivery status is returned separately.

## Privacy and security

- Lead data is collected only after the visitor reviews the summary and checks consent.
- The API validates all eight fields and the phone number.
- Never expose WhatsApp tokens in frontend code or commit secrets.
- Restrict access to D1 and establish a retention/deletion process for enquiry records.
- Add rate limiting / Turnstile before public production launch.
