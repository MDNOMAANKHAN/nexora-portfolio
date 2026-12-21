import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const apiSource = await readFile("functions/_lib/nexora-ai.js", "utf8");
const frontend = await readFile("nexora-chatbot.js", "utf8");
const api = await import("data:text/javascript;base64," + Buffer.from(apiSource).toString("base64"));

const requiredLead = {
  name: "Aisha",
  businessType: "Perfume shop",
  requirement: "Business website",
  features: "Product catalogue and WhatsApp enquiries",
  timeline: "Within one month",
  phone: "+919876543210"
};
assert.equal(api.validateLead(api.normalizeLead(requiredLead)).ok, true,
  "A complete enquiry must be accepted without a business/brand name");
assert.equal(api.validateLead(api.normalizeLead({ ...requiredLead, business: "Noor Perfumes" })).ok, true,
  "A complete enquiry with a volunteered business name must also be accepted");
assert.equal(api.validateLead(api.normalizeLead({ ...requiredLead, features: "" })).ok, false,
  "A genuinely missing required field must block submission");

const db = {
  prepare() {
    return { bind() { return { first: async () => ({ request_count: 1 }) }; } };
  }
};
const env = {
  DB: db,
  AI: {
    async run() {
      return { response: JSON.stringify({ reply: "I understand.", lead: {}, readyForSubmission: false }) };
    }
  }
};
async function chat(messages, lead = {}) {
  const request = new Request("https://nexora.test/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages, lead })
  });
  const response = await api.handleChat(request, env);
  assert.equal(response.status, 200);
  return response.json();
}

const first = await chat([{ role: "user", content: "I need a website" }]);
assert.equal(first.lead.requirement, "Business website");
assert.match(first.reply, /what kind of business/i,
  "The assistant should understand the website request before asking about the business");

const second = await chat([
  { role: "user", content: "I need a website" },
  { role: "assistant", content: first.reply },
  { role: "user", content: "I run a perfume shop" }
], first.lead);
assert.match(second.reply, /browse your products|place orders and pay online/i,
  "The assistant should ask a shop-specific feature question");
assert.doesNotMatch(second.reply, /what(?:'s| is) your business or brand called/i,
  "The assistant must not force a business name before capturing a lead");

assert(frontend.includes('fields=["name","businessType","requirement","features","timeline","phone"]'),
  "The browser completion gate must match the six required server fields");
assert(frontend.includes('data.notificationStatus!=="sent"'),
  "The browser must not claim WhatsApp notification succeeded unless confirmed");
assert(frontend.includes("Retry WhatsApp notification"),
  "The browser must offer a retry when the lead is saved but WhatsApp is not confirmed");

console.log("PASS: optional business name and six-field server validation");
console.log("PASS: intent-first, business-aware chatbot follow-up");
console.log("PASS: frontend completion gate and WhatsApp delivery confirmation");
