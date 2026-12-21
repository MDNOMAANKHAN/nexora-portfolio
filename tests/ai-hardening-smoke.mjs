import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { execFileSync, spawnSync } from "node:child_process";

const worker = await readFile("cloudflare/worker.js", "utf8");
const frontend = await readFile("nexora-chatbot.js", "utf8");
const api = await readFile("functions/_lib/nexora-ai.js", "utf8");
const chatRoute = await readFile("functions/api/chat.js", "utf8");
const leadRoute = await readFile("functions/api/leads.js", "utf8");
const migration = await readFile("cloudflare/migrations/0003_pages_ai_legacy_leads.sql", "utf8");
const headers = await readFile("_headers", "utf8");
const baseline = execFileSync("git", ["show", "origin/feature/nexora-ai-chatbot:cloudflare/worker.js"], { encoding: "utf8" });

const sender = (source) => {
  const start = source.indexOf("async function notifyWhatsApp(env, lead, id) {");
  if (start < 0) return null;
  const end = source.indexOf("\n}", start);
  return end < 0 ? null : source.slice(start, end + 2);
};
assert(sender(worker), "Existing Worker WhatsApp sender is present");
assert.equal(sender(worker), sender(baseline), "Existing Worker WhatsApp sender remains unchanged");
assert(frontend.includes('API_BASE + "/api" + path'), "Chatbot uses same-origin Pages API by default");
assert(frontend.includes('fetch(api("/chat")'), "Chatbot posts to Pages chat route");
assert(frontend.includes('fetch(api("/leads")'), "Chatbot posts to Pages lead route");
assert(frontend.includes("By sharing your contact number and completing this chat, you agree"), "Upfront consent notice is displayed before lead collection");
assert(frontend.includes('fields.every(key=>String(lead[key]||"").trim())'), "Lead is submitted automatically after all required details are collected");
assert(frontend.includes('body:JSON.stringify({lead,consent:true,idempotencyKey:submissionKey})'), "Lead submission records the upfront consent acknowledgement");
assert(!frontend.includes('consent.addEventListener("change"'), "No obsolete consent checkbox handler remains");
assert(frontend.includes("idempotencyKey:submissionKey"), "Browser reuses idempotency key for retries");
assert(!frontend.includes("nexora-ai-api.nexora-tech-api.workers.dev"), "Chatbot no longer depends on missing Worker hostname");
assert(chatRoute.includes("handleChat") && leadRoute.includes("handleLead"), "Pages Function routes are wired");
assert(api.includes("env.LEADS_DB || env.DB"), "Production and preview D1 binding names are supported");
assert(api.includes("env.WHATSAPP_RECIPIENT || env.WHATSAPP_TO"), "Existing WhatsApp recipient variable names are supported");
assert(api.includes("const explicitName =") && api.includes("what name should i use"), "Volunteered and directly requested visitor names are captured");
assert(api.includes('const TEMPLATE_FIELDS = ["name", "businessType", "requirement", "features", "timeline", "phone"]'), "Only six actual lead details are mandatory");
assert(api.includes("business or brand name is optional"), "A brand name never blocks a new business enquiry");
assert(api.includes("WHATSAPP_TEMPLATE_NAME") && api.includes("WHATSAPP_TEMPLATE_LANGUAGE"), "Approved WhatsApp template configuration is reused");
assert(api.includes("INSERT OR IGNORE INTO leads"), "Lead creation is idempotent");
assert(api.includes("notification_status='sending'"), "Notification claim prevents concurrent duplicate sends");
assert(api.includes("notification_status IN ('pending','failed','not_configured')"), "Failed/unconfigured notification can be retried");
assert(!migration.includes("ADD COLUMN business_name"), "Migration preserves legacy required columns");
for (const column of ["business", "business_type", "requirement", "budget", "timeline", "features", "consent", "notification_status", "idempotency_key"]) {
  assert(migration.includes("ADD COLUMN " + column), "Migration adds " + column);
}
assert(migration.includes("CREATE TABLE IF NOT EXISTS api_rate_limits"), "Migration adds D1 rate limiter");
assert(headers.includes("connect-src 'self'"), "CSP permits same-origin Pages API");
assert(!headers.includes("nexora-ai-api.nexora-tech-api.workers.dev"), "CSP no longer relies on missing Worker");

for (const [name, source] of [["Worker", worker], ["chatbot", frontend], ["Pages API", api], ["chat route", chatRoute], ["lead route", leadRoute]]) {
  const check = spawnSync(process.execPath, ["--input-type=module", "--check"], { input: source, encoding: "utf8" });
  assert.equal(check.status, 0, name + " syntax check failed: " + check.stderr);
}
console.log("PASS: same-origin Pages AI routes and frontend consent flow");
console.log("PASS: legacy D1 compatibility migration, idempotency and retry-safe WhatsApp template");
console.log("PASS: existing Worker WhatsApp sender unchanged and CSP tightened");
