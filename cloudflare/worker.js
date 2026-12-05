const ALLOWED_ORIGINS = new Set([
  "https://nexoratechnologies.website",
  "https://www.nexoratechnologies.website",
  "https://32dd16a4.nexora-technologies-3ht.pages.dev"
]);
const MODEL = "@cf/meta/llama-3.3-70b-instruct-fp8-fast";
const MAX_BODY_BYTES = 12_000;

const BUSINESS_CONTEXT = `You are Nexora Technologies' friendly, professional AI business assistant.
Nexora is based in Hyderabad, Telangana, India and serves businesses in Hyderabad and across India.
Services:
- Business websites: responsive sites, typically up to five agreed pages in the starter scope, contact/enquiry paths, metadata, sitemap and performance basics.
- Business Plus websites: up to eight agreed pages, expanded content/service pages, FAQ and stronger enquiry paths.
- Custom web applications: dashboards, portals, booking flows, management systems and custom business workflows.
- Website redesign, support and automation.
Nexora discusses requirements first and provides a written quotation. Never invent fixed prices, guaranteed delivery dates, rankings, features, client claims or guarantees. Hosting, domains, paid tools, third-party subscriptions and maintenance are included only if written into the proposal. Project timelines depend on scope and feedback.
Your goal is to understand the visitor's business and collect exactly these eight lead fields conversationally: name, business, businessType, requirement, budget, timeline, phone, features.
Ask only one useful missing question at a time. Reuse information already given. Do not ask for email. Do not pressure the visitor. Do not ask for passwords, payment details or sensitive personal information.
When all eight fields are present, summarize them and ask the visitor to confirm that Nexora may save the enquiry and send it to the Nexora team on WhatsApp.
Return ONLY valid JSON with this shape:
{"reply":"message for the visitor","lead":{"name":"","business":"","businessType":"","requirement":"","budget":"","timeline":"","phone":"","features":""},"readyForConfirmation":false}
Keep existing lead values when the visitor does not change them. Use empty strings for unknown fields. Set readyForConfirmation true only when all eight fields are non-empty and the reply asks for explicit confirmation. If the visitor confirms, tell the frontend by setting readyForConfirmation true and reply that the enquiry is ready to submit. The frontend still requires the visitor to press the explicit Submit enquiry button.
Use concise, natural English. You may understand Hindi or Telugu, but keep the same JSON structure.`;

function isAllowedOrigin(origin) {
  if (ALLOWED_ORIGINS.has(origin)) return true;
  try {
    const host = new URL(origin).hostname;
    return /^([a-f0-9-]+\\.)?nexora-technologies-3ht\\.pages\\.dev$/i.test(host);
  } catch { return false; }
}
function corsHeaders(origin) {
  const allowed = isAllowedOrigin(origin) ? origin : "https://nexoratechnologies.website";
  return {
    "Access-Control-Allow-Origin": allowed,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
    "Vary": "Origin"
  };
}
function json(data, status, origin) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...corsHeaders(origin) }
  });
}
async function readJson(request) {
  const raw = await request.text();
  if (raw.length > MAX_BODY_BYTES) throw new Error("Request is too large.");
  return JSON.parse(raw || "{}");
}
function clean(value, max = 500) {
  return typeof value === "string" ? value.trim().replace(/[\u0000-\u001f\u007f]/g, "").slice(0, max) : "";
}
function normalizeLead(input) {
  return {
    name: clean(input?.name, 100),
    business: clean(input?.business, 120),
    businessType: clean(input?.businessType, 100),
    requirement: clean(input?.requirement, 180),
    budget: clean(input?.budget, 100),
    timeline: clean(input?.timeline, 100),
    phone: clean(input?.phone, 24),
    features: clean(input?.features, 1200)
  };
}
function validLead(lead) {
  const missing = Object.entries(lead).filter(([, value]) => !value).map(([key]) => key);
  const digits = lead.phone.replace(/\D/g, "");
  if (missing.length) return { ok: false, error: "Please complete all eight enquiry details.", missing };
  if (digits.length < 8 || digits.length > 15) return { ok: false, error: "Please enter a valid phone number." };
  return { ok: true };
}
async function notifyWhatsApp(env, lead, id) {
  if (!env.WHATSAPP_ACCESS_TOKEN || !env.WHATSAPP_PHONE_NUMBER_ID || !env.WHATSAPP_TO) {
    return "not_configured";
  }
  const version = env.WHATSAPP_API_VERSION || "v23.0";
  const message = [
    "New Nexora website enquiry",
    "",
    "Name: " + lead.name,
    "Business: " + lead.business,
    "Business type: " + lead.businessType,
    "Requirement: " + lead.requirement,
    "Budget: " + lead.budget,
    "Timeline: " + lead.timeline,
    "Phone: " + lead.phone,
    "Features: " + lead.features,
    "Lead ID: " + id
  ].join("\n");
  try {
    const response = await fetch(`https://graph.facebook.com/${version}/${env.WHATSAPP_PHONE_NUMBER_ID}/messages`, {
      method: "POST",
      headers: { "Authorization": `Bearer ${env.WHATSAPP_ACCESS_TOKEN}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        recipient_type: "individual",
        to: env.WHATSAPP_TO,
        type: "text",
        text: { preview_url: false, body: message }
      })
    });
    if (!response.ok) return "failed";
    return "sent";
  } catch {
    return "failed";
  }
}
export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders(origin) });
    }
    const url = new URL(request.url);
    if (request.method !== "POST" || !["/chat", "/leads"].includes(url.pathname)) {
      return json({ error: "Not found." }, 404, origin);
    }
    if (origin && !isAllowedOrigin(origin)) return json({ error: "Origin not allowed." }, 403, origin);
    let body;
    try { body = await readJson(request); }
    catch { return json({ error: "Invalid request body." }, 400, origin); }

    if (url.pathname === "/chat") {
      if (!env.AI) return json({ error: "AI service is not configured." }, 503, origin);
      const messages = Array.isArray(body.messages) ? body.messages.slice(-12) : [];
      const safeMessages = messages
        .filter(m => m && ["user", "assistant"].includes(m.role) && typeof m.content === "string")
        .map(m => ({ role: m.role, content: clean(m.content, 1200) }));
      if (!safeMessages.length) return json({ error: "Send a message to start." }, 400, origin);
      try {
        const result = await env.AI.run(MODEL, {
          messages: [{ role: "system", content: BUSINESS_CONTEXT }, ...safeMessages],
          max_tokens: 700,
          temperature: 0.25,
          response_format: { type: "json_object" }
        });
        const raw = result?.response || result?.result?.response || "";
        let parsed;
        try {
          const candidate = raw.replace(/^```(?:json)?/i, "").replace(/```$/i, "").trim();
          parsed = JSON.parse(candidate);
        } catch {
          parsed = { reply: "I can help with that. Could you tell me a little more about your project?", lead: {}, readyForConfirmation: false };
        }
        return json({
          reply: clean(parsed.reply, 1400) || "How can I help with your project?",
          lead: normalizeLead(parsed.lead || {}),
          readyForConfirmation: parsed.readyForConfirmation === true
        }, 200, origin);
      } catch {
        return json({ error: "The assistant is temporarily unavailable. Please try again shortly." }, 502, origin);
      }
    }

    const lead = normalizeLead(body.lead);
    const validation = validLead(lead);
    if (!validation.ok) return json(validation, 422, origin);
    if (body.consent !== true) return json({ error: "Please confirm permission to save and send this enquiry." }, 422, origin);
    if (!env.DB) return json({ error: "Lead storage is not configured." }, 503, origin);
    const id = crypto.randomUUID();
    const createdAt = new Date().toISOString();
    try {
      await env.DB.prepare(
        "INSERT INTO leads (id,name,business,business_type,requirement,budget,timeline,phone,features,consent,created_at,source,notification_status) VALUES (?,?,?,?,?,?,?,?,?,1,?,'website-chatbot','pending')"
      ).bind(id, lead.name, lead.business, lead.businessType, lead.requirement, lead.budget, lead.timeline, lead.phone, lead.features, createdAt).run();
      const notificationStatus = await notifyWhatsApp(env, lead, id);
      await env.DB.prepare("UPDATE leads SET notification_status = ? WHERE id = ?").bind(notificationStatus, id).run();
      return json({ ok: true, leadId: id, notificationStatus, message: "Your enquiry has been saved. The Nexora team will follow up." }, 201, origin);
    } catch {
      return json({ error: "We couldn't save your enquiry. Please try again." }, 500, origin);
    }
  }
};
