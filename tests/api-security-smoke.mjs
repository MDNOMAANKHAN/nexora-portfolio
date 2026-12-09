import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";

const apiSource = await readFile("functions/_lib/nexora-ai.js", "utf8");
const apiUrl = "data:text/javascript;base64," + Buffer.from(apiSource).toString("base64");
const api = await import(apiUrl);

const siteOrigin = "https://nexoratechnologies.website";
const validRequest = new Request(siteOrigin + "/api/leads", {
  method: "POST",
  headers: {
    "Origin": siteOrigin,
    "Content-Type": "application/json",
    "CF-Connecting-IP": "203.0.113.10"
  },
  body: JSON.stringify({ ping: "pong" })
});

assert.equal(api.sameOrigin(validRequest), true, "same-origin browser requests are allowed");
assert.equal(api.sameOrigin(new Request(siteOrigin + "/api/leads", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: "{}"
})), false, "requests without an Origin header are rejected");
assert.equal(api.sameOrigin(new Request(siteOrigin + "/api/leads", {
  method: "POST",
  headers: { "Origin": "https://attacker.example", "Content-Type": "application/json" },
  body: "{}"
})), false, "cross-origin requests are rejected");

const missingOriginResponse = await api.handleLead(new Request(siteOrigin + "/api/leads", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: "{}"
}), {});
assert.equal(missingOriginResponse.status, 403, "lead API rejects non-browser requests with no Origin");

await assert.rejects(
  api.readJson(new Request(siteOrigin + "/api/leads", {
    method: "POST", headers: { "Content-Type": "text/plain" }, body: "{}"
  })),
  /Content-Type must be application\/json/,
  "API accepts JSON only"
);

const parsed = await api.readJson(validRequest.clone());
assert.deepEqual(parsed, { ping: "pong" }, "valid JSON request bodies remain supported");

await assert.rejects(
  api.readJson(new Request(siteOrigin + "/api/leads", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ value: "x".repeat(12_100) })
  })),
  /Request is too large/,
  "API enforces the request body size limit"
);

const response = api.json({ ok: true });
assert.equal(response.headers.get("cache-control"), "no-store");
assert.equal(response.headers.get("x-content-type-options"), "nosniff");
assert.equal(response.headers.get("referrer-policy"), "no-referrer");

const rateLimitCalls = [];
const fakeDb = {
  prepare(sql) {
    const call = { sql, values: [] };
    rateLimitCalls.push(call);
    return {
      bind(...values) {
        call.values = values;
        return {
          first: async () => ({ request_count: 1 }),
          run: async () => ({ meta: { changes: 1 } })
        };
      }
    };
  }
};
const originalRandom = Math.random;
let rate;
try {
  Math.random = () => 0; // deterministically exercise the sampled cleanup branch
  rate = await api.enforceRateLimit(fakeDb, validRequest, "/api/leads");
} finally {
  Math.random = originalRandom;
}
assert.equal(rate.allowed, true, "rate limiting still permits requests within the threshold");
assert(rateLimitCalls.some((call) => call.sql.includes("INSERT INTO api_rate_limits")), "rate limiter increments the D1 bucket");
const cleanupCall = rateLimitCalls.find((call) => call.sql.includes("DELETE FROM api_rate_limits"));
assert(cleanupCall, "sampled cleanup prunes old D1 rate-limit buckets");
assert(cleanupCall.values[0] < Date.now() - 23 * 60 * 60 * 1000, "cleanup preserves at least one day of active buckets");

async function listHtmlFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    if (entry.name === ".git" || entry.name === "node_modules") continue;
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await listHtmlFiles(fullPath));
    else if (entry.isFile() && entry.name.endsWith(".html")) files.push(fullPath);
  }
  return files;
}

const htmlFiles = await listHtmlFiles(".");
for (const htmlPath of htmlFiles) {
  const html = await readFile(htmlPath, "utf8");
  for (const match of html.matchAll(/<form\b[^>]*>/gi)) {
    assert.match(match[0], /\bmethod\s*=\s*["']post["']/i,
      htmlPath + " contains a form that could expose submitted values in a GET URL");
  }
}
const homepage = await readFile("index.html", "utf8");
const formTag = homepage.match(/<form class="inquiry-form" id="project-inquiry"[^>]*>/);
assert(formTag, "the project enquiry form exists");
assert.match(formTag[0], /method="post"/, "the enquiry form submits with POST");
assert.match(homepage, /class="button button-primary inquiry-submit" type="submit" disabled/,
  "the enquiry form fails closed if JavaScript is unavailable");

const frontend = await readFile("script.js", "utf8");
assert(frontend.indexOf("inquiryForm.addEventListener('submit'") < frontend.indexOf("submitButton.disabled = false"),
  "JavaScript enables the form only after installing the submit handler");
const chatbot = await readFile("nexora-chatbot.js", "utf8");
assert(chatbot.includes("el.textContent=text"), "chatbot displays untrusted visitor and AI text using textContent");
assert(!chatbot.includes("/whatsapp-lead"), "active chatbot does not call the retired notification endpoint");
await assert.rejects(readFile("functions/api/whatsapp-lead.js"), { code: "ENOENT" },
  "legacy WhatsApp endpoint must remain removed");
await assert.rejects(readFile("nexora-assistant.js"), { code: "ENOENT" },
  "orphaned legacy assistant must remain removed");

const zapRules = await readFile(".zap/rules.tsv", "utf8");
const rules = new Map(zapRules.split(/\r?\n/).filter((line) => line.trim() && !line.trim().startsWith("#"))
  .map((line) => {
    const [id, level] = line.split(/\s+/);
    return [id, level];
  }));
for (const id of ["10024", "10055", "10098"]) {
  assert.equal(rules.get(id), "FAIL", "ZAP rule " + id + " must block known security regressions");
}
assert.equal(rules.get("10031"), "WARN", "low-confidence potential-XSS hotspots remain review warnings, not claimed exploits");

console.log("PASS: strict same-origin and JSON-only Pages API requests");
console.log("PASS: request size limits, API response headers and D1 rate-limit cleanup");
console.log("PASS: HTML forms cannot default to GET; no-JavaScript enquiry submission fails closed");
console.log("PASS: chatbot treats untrusted messages as text and no longer exposes the legacy WhatsApp route");
console.log("PASS: ZAP blocks PII-in-URL, wildcard CSP and wildcard CORS regressions");
