import assert from "node:assert/strict";
import { onRequestOptions, onRequestPost } from "../functions/api/whatsapp-lead.js";

const origin = "https://nexoratechnologies.website";
const makeRequest = (body = "{}", originHeader = origin) => new Request(origin + "/api/whatsapp-lead", {
  method: "POST",
  headers: { Origin: originHeader, "Content-Type": "application/json", "CF-Connecting-IP": "203.0.113.10" },
  body
});
const makeDb = (count) => ({
  prepare() {
    return { bind() { return { async first() { return { request_count: count }; } }; } };
  }
});
const whatsappEnv = (db) => ({
  DB: db,
  WHATSAPP_ACCESS_TOKEN: "test-token",
  WHATSAPP_PHONE_NUMBER_ID: "test-phone-id",
  WHATSAPP_RECIPIENT: "910000000000"
});

const blocked = await onRequestPost({ request: makeRequest("{}", "https://attacker.example"), env: {} });
assert.equal(blocked.status, 403);

const preflight = await onRequestOptions({
  request: new Request(origin + "/api/whatsapp-lead", { method: "OPTIONS", headers: { Origin: origin } }),
  env: {}
});
assert.equal(preflight.status, 204);
assert.equal(preflight.headers.get("Access-Control-Allow-Origin"), origin);

const noDb = await onRequestPost({ request: makeRequest(), env: {} });
assert.equal(noDb.status, 503, "endpoint must fail closed when rate-limit storage is unavailable");

const limited = await onRequestPost({ request: makeRequest(), env: whatsappEnv(makeDb(9)) });
assert.equal(limited.status, 429, "ninth request in a ten-minute window must be rate limited");
assert.ok(Number(limited.headers.get("retry-after")) > 0);

const invalidPhoneBody = JSON.stringify({
  name: "Test", phone: "12", business: "Test business", projectType: "Website", timeframe: "Soon"
});
const invalidPhone = await onRequestPost({
  request: makeRequest(invalidPhoneBody),
  env: whatsappEnv(makeDb(1))
});
assert.equal(invalidPhone.status, 400, "invalid phone must be rejected before contacting Meta");

const oversized = await onRequestPost({
  request: makeRequest(" ".repeat(12001)),
  env: whatsappEnv(makeDb(1))
});
assert.equal(oversized.status, 413, "oversized request must be rejected");

console.log("PASS untrusted origins are rejected");
console.log("PASS rate limiting fails closed without D1");
console.log("PASS WhatsApp endpoint applies the shared eight-per-ten-minute IP limit");
console.log("PASS phone numbers and request body size are validated before external API calls");
