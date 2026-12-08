const encoder = new TextEncoder();
const ADMIN_EMAIL = "admin@gmail.com";
const COOKIE = "__Host-nexora_crm_session";
const SESSION_SECONDS = 12 * 60 * 60;
const PBKDF2_ITERATIONS = 310000;

function b64url(bytes) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
}
function fromB64url(value) {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized + "=".repeat((4 - normalized.length % 4) % 4);
  return Uint8Array.from(atob(padded), (char) => char.charCodeAt(0));
}
function randomBytes(length = 16) {
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  return bytes;
}
function cookieValue(request) {
  const cookies = (request.headers.get("Cookie") || "").split(";");
  const entry = cookies.map((item) => item.trim()).find((item) => item.startsWith(COOKIE + "="));
  return entry ? entry.slice(COOKIE.length + 1) : "";
}
function originAllowed(request) {
  const origin = request.headers.get("Origin");
  return !origin || origin === new URL(request.url).origin;
}
async function deriveKey(password, salt) {
  const material = await crypto.subtle.importKey("raw", encoder.encode(password), { name: "PBKDF2" }, false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: { name: "SHA-256" }, salt: new Uint8Array(salt), iterations: PBKDF2_ITERATIONS }, material, 256);
  return new Uint8Array(bits);
}
export async function hashPassword(password) {
  const salt = randomBytes(16);
  const hash = await deriveKey(password, salt);
  return { salt: b64url(salt), hash: b64url(hash) };
}
export async function verifyPassword(password, salt, expectedHash) {
  try {
    const actual = await deriveKey(password, fromB64url(salt));
    const expected = fromB64url(expectedHash);
    if (actual.length !== expected.length) return false;
    let difference = 0;
    for (let index = 0; index < actual.length; index++) difference |= actual[index] ^ expected[index];
    return difference === 0;
  } catch { return false; }
}
async function signingKey(env) {
  const secret = String(env.CRM_SESSION_SECRET || "");
  if (secret.length < 32) throw new Error("CRM session secret is not configured.");
  const key = await crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
  return key;
}
async function signSession(payload, env) {
  const body = b64url(encoder.encode(JSON.stringify(payload)));
  const signature = new Uint8Array(await crypto.subtle.sign("HMAC", await signingKey(env), encoder.encode(body)));
  return body + "." + b64url(signature);
}
export async function createSessionCookie(email, env, passwordChangedAt) {
  const now = Math.floor(Date.now() / 1000);
  const token = await signSession({ sub: email, iat: now, exp: now + SESSION_SECONDS, pwd: passwordChangedAt }, env);
  return COOKIE + "=" + token + "; Path=/; Max-Age=" + SESSION_SECONDS + "; HttpOnly; Secure; SameSite=Strict";
}
export function clearSessionCookie() {
  return COOKIE + "=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Strict";
}
export function crmJson(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store, max-age=0",
      "x-content-type-options": "nosniff",
      "vary": "Cookie",
      ...extraHeaders
    }
  });
}
export async function requireCrmAdmin(request, env) {
  try {
    const token = cookieValue(request);
    const [body, signature] = token.split(".");
    if (!body || !signature) throw new Error("Missing session");
    const valid = await crypto.subtle.verify("HMAC", await signingKey(env), fromB64url(signature), encoder.encode(body));
    if (!valid) throw new Error("Invalid session");
    const payload = JSON.parse(new TextDecoder().decode(fromB64url(body)));
    const now = Math.floor(Date.now() / 1000);
    if (payload.sub !== ADMIN_EMAIL || !Number.isFinite(payload.exp) || payload.exp <= now) throw new Error("Expired session");
    const admin = await env.LEADS_DB.prepare("SELECT password_changed_at FROM crm_admin_auth WHERE id = 1 AND email = ?").bind(ADMIN_EMAIL).first();
    if (!admin || !payload.pwd || payload.pwd !== admin.password_changed_at) throw new Error("Session revoked");
    return { ok: true, email: ADMIN_EMAIL };
  } catch {
    return { ok: false, response: crmJson({ error: "Authentication required. Please sign in again." }, 401) };
  }
}
export function isValidStage(stage) {
  return ["new", "contacted", "qualified", "proposal_sent", "won", "lost"].includes(stage);
}
export function requestOriginAllowed(request) {
  return originAllowed(request);
}
export function getClientIp(request) {
  return request.headers.get("CF-Connecting-IP") || "unknown";
}
export async function hashIp(ip, env) {
  const key = await signingKey(env);
  return b64url(new Uint8Array(await crypto.subtle.sign("HMAC", key, encoder.encode("login-ip:" + ip))));
}
