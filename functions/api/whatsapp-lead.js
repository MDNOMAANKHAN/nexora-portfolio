import { enforceRateLimit, getDB } from "../_lib/nexora-ai.js";

const PAGES_PROJECT_HOST = "nexora-technologies-3ht.pages.dev";

const getAllowedOrigin = (request, env) => {
  const origin = request.headers.get("Origin") || "";
  if (!origin) return null;

  const configured = (env.ALLOWED_ORIGINS || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

  if (configured.includes(origin)) return origin;

  // Permit this Pages project's own production and deployment-preview URLs.
  // Do not permit arbitrary pages.dev projects or non-HTTPS origins.
  try {
    const parsed = new URL(origin);
    const isThisPagesProject =
      parsed.protocol === "https:" &&
      !parsed.port &&
      (parsed.hostname === PAGES_PROJECT_HOST ||
        parsed.hostname.endsWith("." + PAGES_PROJECT_HOST)) &&
      parsed.origin === origin;
    return isThisPagesProject ? origin : null;
  } catch {
    return null;
  }
};

const json = (body, status = 200, headers = {}) => new Response(JSON.stringify(body), {
  status,
  headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...headers }
});

export async function onRequestOptions({ request, env }) {
  const origin = getAllowedOrigin(request, env);
  if (!origin) return new Response(null, { status: 403 });
  return new Response(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": origin,
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Access-Control-Max-Age": "86400",
      "Vary": "Origin"
    }
  });
}

export async function onRequestPost({ request, env }) {
  const origin = getAllowedOrigin(request, env);
  if (!origin) return json({ error: "Origin not allowed." }, 403);

  const cors = { "Access-Control-Allow-Origin": origin, "Vary": "Origin" };
  const db = getDB(env);
  if (!db) return json({ error: "Request protection is not configured." }, 503, cors);

  // Eight requests per IP per ten minutes; fail closed if D1 protection is unavailable.
  try {
    const rate = await enforceRateLimit(db, request, "/api/whatsapp-lead");
    if (!rate.allowed) {
      return json({ error: "Too many enquiries. Please wait and try again." }, 429, {
        ...cors,
        "retry-after": String(rate.retryAfter)
      });
    }
  } catch {
    return json({ error: "Request protection is temporarily unavailable. Please try again shortly." }, 503, cors);
  }
  if (!env.WHATSAPP_ACCESS_TOKEN || !env.WHATSAPP_PHONE_NUMBER_ID || !env.WHATSAPP_RECIPIENT) {
    return json({ error: "WhatsApp notification is not configured yet." }, 503, cors);
  }

  let input;
  try {
    const raw = await request.text();
    if (new TextEncoder().encode(raw).byteLength > 12000) return json({ error: "Enquiry is too large." }, 413, cors);
    input = JSON.parse(raw);
    if (!input || typeof input !== "object" || Array.isArray(input)) return json({ error: "Invalid request body." }, 400, cors);
  } catch {
    return json({ error: "Invalid request body." }, 400, cors);
  }

  const clean = (value, max = 500) => typeof value === "string" ? value.replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, max) : "";
  const fields = {
    name: clean(input.name, 100),
    phone: clean(input.phone, 40),
    business: clean(input.business, 120),
    projectType: clean(input.projectType, 160),
    requirements: clean(input.requirements, 700) || "Not provided",
    timeframe: clean(input.timeframe, 100),
    leadReference: "NEX-" + crypto.randomUUID().replace(/-/g, "").slice(0, 10).toUpperCase()
  };
  if (!fields.name || !fields.phone || !fields.business || !fields.projectType || !fields.timeframe) {
    return json({ error: "Please complete the required enquiry fields." }, 400, cors);
  }
  const phoneDigits = fields.phone.replace(/\D/g, "");
  if (phoneDigits.length < 8 || phoneDigits.length > 15) return json({ error: "Please enter a valid phone number." }, 400, cors);

  const version = env.WHATSAPP_API_VERSION || "v27.0";
  const templateName = env.WHATSAPP_TEMPLATE_NAME || "nexora_new_lead";
  const language = env.WHATSAPP_TEMPLATE_LANGUAGE || "en";
  const payload = {
    messaging_product: "whatsapp",
    recipient_type: "individual",
    to: env.WHATSAPP_RECIPIENT.replace(/\D/g, ""),
    type: "template",
    template: {
      name: templateName,
      language: { code: language },
      components: [{
        type: "body",
        parameters: [
          { type: "text", text: fields.name },
          { type: "text", text: fields.phone },
          { type: "text", text: fields.business },
          { type: "text", text: fields.projectType },
          { type: "text", text: fields.requirements },
          { type: "text", text: fields.timeframe },
          { type: "text", text: fields.leadReference }
        ]
      }]
    }
  };

  let metaResponse;
  try {
    metaResponse = await fetch(`https://graph.facebook.com/${version}/${env.WHATSAPP_PHONE_NUMBER_ID}/messages`, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${env.WHATSAPP_ACCESS_TOKEN}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });
  } catch {
    return json({ error: "Could not reach WhatsApp. Please try again later." }, 502, cors);
  }

  const result = await metaResponse.json().catch(() => ({}));
  if (!metaResponse.ok) {
    // Do not return Meta's raw response because it may contain account details.
    return json({ error: "WhatsApp could not accept this notification. Check the template, sender and permissions in Meta." }, 502, cors);
  }

  return json({ ok: true, leadReference: fields.leadReference, messageId: result.messages?.[0]?.id || null }, 200, cors);
}
