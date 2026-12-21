const ADMIN_EMAIL = "admin@gmail.com";
const COOKIE = "__Host-nexora_crm_session";
const SESSION_SECONDS = 12 * 60 * 60;
const PBKDF2_ITERATIONS = 210000;
const encoder = new TextEncoder();
function b64url(bytes) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_");
}
function fromB64url(value) {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  return Uint8Array.from(atob(normalized + "=".repeat((4 - normalized.length % 4) % 4)), c => c.charCodeAt(0));
}
function randomBytes(length = 16) { const bytes = new Uint8Array(length); crypto.getRandomValues(bytes); return bytes; }
async function derivePassword(password, salt) {
  const key = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, ["deriveBits"]);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations: PBKDF2_ITERATIONS }, key, 256));
}
export async function hashPassword(password) { const salt = randomBytes(16); return { salt: b64url(salt), hash: b64url(await derivePassword(password, salt)) }; }
export async function verifyPassword(password, salt, expectedHash) {
  try { const actual = await derivePassword(password, fromB64url(salt)), expected = fromB64url(expectedHash); if (actual.length !== expected.length) return false; let diff = 0; for (let i=0;i<actual.length;i++) diff |= actual[i] ^ expected[i]; return diff === 0; } catch { return false; }
}
async function signingKey(env) {
  const secret = String(env.CRM_SESSION_SECRET || "");
  if (secret.length < 32) throw new Error("CRM session secret is not configured.");
  return crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
}
async function signSession(payload, env) {
  const body = b64url(encoder.encode(JSON.stringify(payload)));
  const sig = new Uint8Array(await crypto.subtle.sign("HMAC", await signingKey(env), encoder.encode(body)));
  return body + "." + b64url(sig);
}
function getCookie(request) {
  const item = (request.headers.get("Cookie") || "").split(";").map(x => x.trim()).find(x => x.startsWith(COOKIE + "="));
  return item ? item.slice(COOKIE.length + 1) : "";
}
export async function createSessionCookie(email, env, passwordChangedAt) {
  const now = Math.floor(Date.now()/1000), token = await signSession({ sub: email, iat: now, exp: now + SESSION_SECONDS, pwd: passwordChangedAt }, env);
  return COOKIE + "=" + token + "; Path=/; Max-Age=" + SESSION_SECONDS + "; HttpOnly; Secure; SameSite=Strict";
}
export function clearSessionCookie() { return COOKIE + "=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Strict"; }
export function crmJson(data, status=200, headers={}) {
  return new Response(JSON.stringify(data), { status, headers: { "content-type":"application/json; charset=utf-8", "cache-control":"no-store, max-age=0", "x-content-type-options":"nosniff", "vary":"Cookie", ...headers } });
}
export async function requireCrmAdmin(request, env) {
  try {
    const db = env.LEADS_DB || env.DB; if (!db) throw new Error("Database unavailable");
    const [body, signature] = getCookie(request).split("."); if (!body || !signature) throw new Error("Missing session");
    const valid = await crypto.subtle.verify("HMAC", await signingKey(env), fromB64url(signature), encoder.encode(body)); if (!valid) throw new Error("Invalid session");
    const payload = JSON.parse(new TextDecoder().decode(fromB64url(body))), now = Math.floor(Date.now()/1000);
    if (payload.sub !== ADMIN_EMAIL || !Number.isFinite(payload.exp) || payload.exp <= now) throw new Error("Expired session");
    const admin = await db.prepare("SELECT password_changed_at FROM crm_admin_auth WHERE id=1 AND email=?").bind(ADMIN_EMAIL).first();
    if (!admin || !payload.pwd || payload.pwd !== admin.password_changed_at) throw new Error("Session revoked");
    return { ok:true, email:ADMIN_EMAIL };
  } catch { return { ok:false, response:crmJson({ error:"Authentication required. Please sign in again." },401) }; }
}
export function isValidStage(stage) { return ["new","contacted","qualified","proposal_sent","won","lost"].includes(stage); }
export function requestOriginAllowed(request) { const origin=request.headers.get("Origin"); return !origin || origin===new URL(request.url).origin; }
export async function hashIp(ip, env) { return b64url(new Uint8Array(await crypto.subtle.sign("HMAC", await signingKey(env), encoder.encode("crm-login:"+ip)))); }
export { ADMIN_EMAIL };
