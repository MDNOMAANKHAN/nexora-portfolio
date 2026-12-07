# Nexora WhatsApp lead notifications

This repository uses a Cloudflare Pages Function at `/api/whatsapp-lead` to send the approved `nexora_new_lead` template to the Nexora notification recipient. The Meta access token is read only by the server function; never put it in browser JavaScript or commit it to Git.

## Cloudflare Pages configuration

In Cloudflare Dashboard → Workers & Pages → **nexora-technologies** → Settings → Variables and Secrets, configure the following for the **Preview** environment first:

### Encrypted secret

| Name | Value |
|---|---|
| `WHATSAPP_ACCESS_TOKEN` | A fresh Meta access token with `whatsapp_business_messaging` permission |

### Plain-text variables

| Name | Value |
|---|---|
| `WHATSAPP_PHONE_NUMBER_ID` | Phone Number ID of the WhatsApp API sender (use the temporary test sender ID for initial testing) |
| `WHATSAPP_RECIPIENT` | `917330804540` |
| `WHATSAPP_TEMPLATE_NAME` | `nexora_new_lead` |
| `WHATSAPP_TEMPLATE_LANGUAGE` | Exact language code shown for the approved template in WhatsApp Manager (commonly `en` or `en_US`; verify before sending) |
| `WHATSAPP_API_VERSION` | `v27.0` |
| `ALLOWED_ORIGINS` | Exact comma-separated preview origins, e.g. `https://feature-nexora-guided-whatsa.nexora-technologies-3ht.pages.dev,https://ee52ce45.nexora-technologies-3ht.pages.dev` |

Add the encrypted secret using **Encrypt**. Do not add the token as a plain-text variable.

After preview testing succeeds, configure the same names separately for **Production**, replacing the test Phone Number ID/token with credentials for the real production WhatsApp API sender. Do not register or migrate the personal WhatsApp number until its Business app/coexistence eligibility is confirmed.

## Local development

Use a local `.dev.vars` file (never commit it) with the same names and values. Keep it out of Git. The Pages Function requires an exact matching `Origin` in `ALLOWED_ORIGINS`.

## Template mapping

1. Customer name
2. Customer phone
3. Business name
4. Project type / service
5. Requirements
6. Timeframe
7. Generated lead reference

The Function sends a template message to the configured business recipient. It does not send a message to the customer. The website still offers the customer the existing optional click-to-WhatsApp handoff.

## Important deployment safety

- Configure secrets for Preview before testing the preview deployment.
- Keep Production variables separate until the production sender is ready.
- A test sender can only send templates available to its own WhatsApp Business Account. If `nexora_new_lead` is not available to the test WABA, use the Meta test template for smoke testing or connect the correct WABA/sender.
- Add Cloudflare rate limiting and Turnstile protection before promoting the public endpoint to production. CORS is not an anti-bot control.
- Do not log access tokens, customer enquiry bodies, or Meta authorization headers.

## Current Preview binding note

The guided /api/whatsapp-lead Function sends the approved WhatsApp template directly through Meta and does not query D1 or Workers AI. The Cloudflare Pages Preview project may retain a D1 binding named DB; if present, it must reference the existing nexora-client-leads database in this account (database ID 42d3eea4-885d-4a2f-a7ec-8212a082cc54), not an obsolete database ID. This Function does not persist enquiry records in D1; its successful response confirms that Meta accepted the WhatsApp template request.
