const required = ["name", "business", "businessType", "requirement", "budget", "timeline", "phone", "features"];
const clean = value => String(value ?? "").trim().slice(0, 1200);

export async function onRequestPost({ request, env }) {
  try {
    if (!env.DB) return json({ error: "Lead storage is not configured yet." }, 503);
    const body = await request.json();
    const lead = Object.fromEntries(required.map(key => [key, clean(body[key])]));
    if (required.some(key => !lead[key])) return json({ error: "Please complete all eight project details." }, 400);
    const digits = lead.phone.replace(/[^0-9]/g, "");
    if (digits.length < 10 || digits.length > 15) return json({ error: "Please provide a valid contact number." }, 400);
    if (body.consent !== true) return json({ error: "Please agree to the enquiry privacy notice before submitting." }, 400);

    const id = crypto.randomUUID();
    await env.DB.prepare(`INSERT INTO leads
      (id,name,business,business_type,requirement,budget,timeline,phone,features,consent,source)
      VALUES (?,?,?,?,?,?,?,?,?,1,'website-chatbot')`)
      .bind(id, lead.name, lead.business, lead.businessType, lead.requirement, lead.budget, lead.timeline, lead.phone, lead.features)
      .run();

    let whatsapp = "not_configured";
    if (env.WHATSAPP_TOKEN && env.WHATSAPP_PHONE_NUMBER_ID && env.WHATSAPP_TO) {
      const message = [
        "New Nexora website enquiry",
        `Name: ${lead.name}`, `Business: ${lead.business}`, `Business type: ${lead.businessType}`,
        `Requirement: ${lead.requirement}`, `Budget: ${lead.budget}`, `Timeline: ${lead.timeline}`,
        `Phone: ${lead.phone}`, `Features: ${lead.features}`, `Lead ID: ${id}`
      ].join("\\n");
      const sent = await fetch(`https://graph.facebook.com/v26.0/${env.WHATSAPP_PHONE_NUMBER_ID}/messages`, {
        method: "POST",
        headers: { "Authorization": `Bearer ${env.WHATSAPP_TOKEN}`, "Content-Type": "application/json" },
        body: JSON.stringify({ messaging_product: "whatsapp", recipient_type: "individual", to: env.WHATSAPP_TO, type: "text", text: { preview_url: false, body: message } })
      });
      whatsapp = sent.ok ? "sent" : "failed";
    }
    return json({ ok: true, leadId: id, whatsapp });
  } catch (error) {
    return json({ error: "We couldn't save your enquiry. Please try again or contact us on WhatsApp." }, 500);
  }
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });
}
