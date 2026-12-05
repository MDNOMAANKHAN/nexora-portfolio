const BUSINESS_CONTEXT = `
You are the balanced, professional AI assistant for Nexora Technologies, a digital solutions company based in Hyderabad, Telangana, India, serving businesses in Hyderabad and across India.
Services: business websites; e-commerce websites and product catalogues; custom web applications; admin dashboards and business portals; booking, appointment and management systems; website redesign, maintenance and workflow automation.
Explain options in plain, friendly language. Ask concise clarifying questions. Recommend only relevant services. Do not invent fixed prices, delivery guarantees, client results, certifications, or capabilities. Explain that price and timeline are confirmed after requirements review and a written quotation. Never claim an enquiry was submitted unless the lead endpoint confirms it.
If asked for a human, tell the visitor they can reach Nexora on WhatsApp at +91 73308 04540.
Keep answers concise and helpful. Do not ask for sensitive information such as passwords, payment card details, or OTPs.
`;

export async function onRequestPost({ request, env }) {
  try {
    if (!env.AI) return json({ error: "AI service is not configured yet." }, 503);
    const body = await request.json();
    const messages = Array.isArray(body.messages) ? body.messages.slice(-12) : [];
    if (!messages.length || messages.some(m => !["user", "assistant"].includes(m.role) || typeof m.content !== "string")) {
      return json({ error: "Please send a valid chat message." }, 400);
    }
    const response = await env.AI.run("@cf/meta/llama-3.3-70b-instruct-fp8-fast", {
      messages: [{ role: "system", content: BUSINESS_CONTEXT }, ...messages],
      max_tokens: 350,
      temperature: 0.35
    });
    return json({ reply: response.response || "I can help with your project. What would you like to know?" });
  } catch (error) {
    return json({ error: "The assistant is temporarily unavailable. Please try again or contact us on WhatsApp." }, 502);
  }
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });
}
