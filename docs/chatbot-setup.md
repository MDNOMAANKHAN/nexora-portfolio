# Nexora AI chatbot setup

The website is a static Cloudflare Pages site. The chatbot uses Pages Functions at `/api/chat` and `/api/leads`, Cloudflare Workers AI, and D1. Existing page styles and sections are not redesigned.

## Cloudflare setup required

1. The D1 database `nexora-leads` has already been created in the connected Cloudflare account (database ID is recorded in `wrangler.toml`; primary location APAC).
2. The `leads` table and indexes from `migrations/0001_create_leads.sql` have already been applied and verified.
3. Ensure Workers AI is enabled for the account and the Cloudflare Pages project has the `AI` binding and `DB` D1 binding from `wrangler.toml`.
4. Add these Pages project secrets/variables before testing production:
   - `WHATSAPP_TOKEN`: Meta WhatsApp Cloud API permanent/system-user access token.
   - `WHATSAPP_PHONE_NUMBER_ID`: WhatsApp Cloud API phone-number ID for the sender.
   - `WHATSAPP_TO`: destination business owner's number in international digits, without plus sign.
5. Deploy a preview branch and test the chat, AI response, all eight fields, invalid phone, consent requirement, D1 row, and WhatsApp delivery.

## Important WhatsApp note

A `wa.me` click-to-chat link only opens a user-composed message; it cannot silently notify the business. No automated WhatsApp provider, sender number or API credentials had previously been configured in the repository. This implementation therefore supports Meta WhatsApp Cloud API, but automated notifications remain inactive until a WhatsApp Business Platform sender is registered and the three secrets above are configured. The lead is stored first; WhatsApp delivery status is returned separately.

## Privacy and security

- Lead data is collected only after the visitor reviews the summary and checks consent.
- The API validates all eight fields and the phone number.
- Never expose WhatsApp tokens in frontend code or commit secrets.
- Restrict access to D1 and establish a retention/deletion process for enquiry records.
- Add rate limiting / Turnstile before public production launch.
