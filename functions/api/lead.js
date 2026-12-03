const requestWindows = new Map();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS = 5;

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff"
    }
  });
}

function limited(ip) {
  const now = Date.now();
  const entry = requestWindows.get(ip);
  if (!entry || now - entry.startedAt >= WINDOW_MS) {
    requestWindows.set(ip, { startedAt: now, count: 1 });
    return false;
  }
  entry.count += 1;
  return entry.count > MAX_REQUESTS;
}

function clean(value, max = 1000) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

async function notifyNexoraOnWhatsApp(env, lead) {
  const token = env.WHATSAPP_ACCESS_TOKEN;
  const phoneNumberId = env.WHATSAPP_PHONE_NUMBER_ID;
  const recipient = clean(env.WHATSAPP_TO, 20).replace(/[^0-9]/g, "");

  // Lead capture must continue working even before WhatsApp credentials are configured.
  if (!token || !phoneNumberId || !recipient) {
    console.warn("Nexora WhatsApp notification is not configured; lead was saved to D1.");
    return false;
  }

  const templateName = clean(env.WHATSAPP_TEMPLATE_NAME || "nexora_new_lead", 80);
  const language = clean(env.WHATSAPP_TEMPLATE_LANGUAGE || "en", 20);
  const graphVersion = clean(env.WHATSAPP_GRAPH_API_VERSION || "v27.0", 12);

  const parameters = [
    lead.name,
    lead.phone,
    lead.business,
    lead.project,
    lead.goals.slice(0, 900),
    lead.timeframe,
    lead.id
  ].map((value) => ({
    type: "text",
    text: String(value || "-").slice(0, 1024)
  }));

  try {
    const response = await fetch(
      `https://graph.facebook.com/${graphVersion}/${phoneNumberId}/messages`,
      {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          messaging_product: "whatsapp",
          recipient_type: "individual",
          to: recipient,
          type: "template",
          template: {
            name: templateName,
            language: { code: language },
            components: [{
              type: "body",
              parameters
            }]
          }
        })
      }
    );

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      console.error("Nexora WhatsApp notification failed:", {
        status: response.status,
        code: error?.error?.code || "unknown",
        type: error?.error?.type || "unknown"
      });
      return false;
    }

    return true;
  } catch (error) {
    console.error("Nexora WhatsApp notification request failed:", error?.name || "unknown");
    return false;
  }
}

export async function onRequestPost({ request, env }) {
  const origin = request.headers.get("Origin");
  if (origin && origin !== new URL(request.url).origin) {
    return json({ error: "This request is not allowed." }, 403);
  }

  const ip = request.headers.get("CF-Connecting-IP") || "unknown";
  if (limited(ip)) return json({ error: "Please wait before submitting another enquiry." }, 429);

  if (!env.LEADS_DB) {
    console.error("Nexora lead capture: LEADS_DB binding is missing.");
    return json({ error: "Lead capture is temporarily unavailable." }, 503);
  }

  let body;
  try {
    const raw = await request.text();
    if (raw.length > 8000) return json({ error: "Enquiry is too large." }, 413);
    body = JSON.parse(raw);
  } catch {
    return json({ error: "Please submit valid enquiry details." }, 400);
  }

  const name = clean(body?.name, 100);
  const phone = clean(body?.phone, 30);
  const phoneDigits = phone.replace(/[^0-9]/g, "");
  const business = clean(body?.business, 160);
  const project = clean(body?.project, 200);
  const goals = clean(body?.goals, 2000);
  const timeframe = clean(body?.timeframe, 120);

  if (!name || !business || !project || !goals || !timeframe || phoneDigits.length < 8 || phoneDigits.length > 15) {
    return json({ error: "Please provide a name, valid phone number and all project details." }, 400);
  }
  if (body?.consent !== true) {
    return json({ error: "Contact permission is required before saving an enquiry." }, 400);
  }

  const id = crypto.randomUUID();
  const createdAt = new Date().toISOString();
  const lead = { id, name, phone, business, project, goals, timeframe };

  try {
    await env.LEADS_DB.prepare(
      "INSERT INTO leads (id, created_at, name, phone, business_name, project_type, goals, timeframe, source) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)"
    ).bind(id, createdAt, name, phone, business, project, goals, timeframe, "ai-chat").run();

    // Notification failure never rolls back or hides a successfully stored lead.
    const whatsappNotified = await notifyNexoraOnWhatsApp(env, lead);
    return json({ ok: true, id, notification: whatsappNotified ? "sent" : "pending-configuration-or-delivery" });
  } catch (error) {
    console.error("Nexora lead database insert failed:", error);
    return json({ error: "We couldn't save your enquiry. Please contact Nexora on WhatsApp." }, 500);
  }
}
