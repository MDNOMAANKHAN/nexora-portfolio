import { crmJson, createSessionCookie, hashPassword, hashIp, getClientIp, requestOriginAllowed, verifyPassword } from "../../_lib/crm-auth.js";

const ADMIN_EMAIL = "admin@gmail.com";
const WINDOW_SECONDS = 15 * 60;
const MAX_ATTEMPTS = 8;

export async function onRequestPost({ request, env }) {
  if (!requestOriginAllowed(request)) return crmJson({ error: "Origin not allowed." }, 403);
  if (!env.LEADS_DB || !env.CRM_SESSION_SECRET) return crmJson({ error: "Administrator sign-in is not configured yet." }, 503);
  if (!(request.headers.get("content-type") || "").includes("application/json")) return crmJson({ error: "JSON content type required." }, 415);
  let body;
  try {
    if (Number(request.headers.get("content-length") || 0) > 3000) return crmJson({ error: "Request too large." }, 413);
    body = await request.json();
  } catch { return crmJson({ error: "Invalid sign-in request." }, 400); }
  const email = String(body.email || "").trim().toLowerCase();
  const password = typeof body.password === "string" ? body.password : "";
  if (email !== ADMIN_EMAIL || !password || password.length > 256) return crmJson({ error: "Email or password is incorrect." }, 401);

  let stage = "start";
  try {
    stage = "hash-client-ip";
    const ipHash = await hashIp(getClientIp(request), env);
    const now = Math.floor(Date.now() / 1000);

    stage = "write-login-attempt";
    await env.LEADS_DB.prepare(
      "INSERT INTO crm_login_attempts (ip_hash, window_started_at, attempts) VALUES (?, ?, 1) " +
      "ON CONFLICT(ip_hash) DO UPDATE SET attempts = CASE WHEN window_started_at < ? THEN 1 ELSE attempts + 1 END, " +
      "window_started_at = CASE WHEN window_started_at < ? THEN excluded.window_started_at ELSE window_started_at END"
    ).bind(ipHash, now, now - WINDOW_SECONDS, now - WINDOW_SECONDS).run();

    stage = "read-login-throttle";
    const throttle = await env.LEADS_DB.prepare("SELECT attempts, window_started_at FROM crm_login_attempts WHERE ip_hash = ?").bind(ipHash).first();
    if (Number(throttle?.attempts || 0) > MAX_ATTEMPTS && Number(throttle?.window_started_at || 0) >= now - WINDOW_SECONDS) {
      return crmJson({ error: "Too many sign-in attempts. Wait 15 minutes and try again." }, 429);
    }

    stage = "read-admin-account";
    let admin = await env.LEADS_DB.prepare("SELECT email, password_salt, password_hash, password_changed_at FROM crm_admin_auth WHERE id = 1").first();
    if (!admin) {
      if (!env.CRM_INITIAL_PASSWORD) return crmJson({ error: "Administrator account is not initialized. Configure the initial password secret." }, 503);
      if (password !== env.CRM_INITIAL_PASSWORD) return crmJson({ error: "Email or password is incorrect." }, 401);

      stage = "hash-initial-password";
      const credentials = await hashPassword(password);

      stage = "create-admin-account";
      await env.LEADS_DB.prepare(
        "INSERT OR IGNORE INTO crm_admin_auth (id, email, password_salt, password_hash, password_changed_at) VALUES (1, ?, ?, ?, ?)"
      ).bind(ADMIN_EMAIL, credentials.salt, credentials.hash, new Date().toISOString()).run();

      stage = "reload-admin-account";
      admin = await env.LEADS_DB.prepare("SELECT email, password_salt, password_hash, password_changed_at FROM crm_admin_auth WHERE id = 1").first();
    }

    stage = "verify-admin-password";
    if (!admin || admin.email !== ADMIN_EMAIL || !(await verifyPassword(password, admin.password_salt, admin.password_hash))) {
      return crmJson({ error: "Email or password is incorrect." }, 401);
    }

    stage = "clear-login-throttle";
    await env.LEADS_DB.prepare("DELETE FROM crm_login_attempts WHERE ip_hash = ?").bind(ipHash).run();

    stage = "create-session";
    return crmJson({ ok: true, email: ADMIN_EMAIL }, 200, { "set-cookie": await createSessionCookie(ADMIN_EMAIL, env, admin.password_changed_at) });
  } catch (error) {
    console.error("CRM admin login failed", {
      stage,
      errorName: error instanceof Error ? error.name : "UnknownError",
      errorMessage: error instanceof Error ? error.message : String(error)
    });
    return crmJson({ error: "Sign-in could not be completed. Check the CRM database migration and configuration.", diagnostic: { stage, errorName: error instanceof Error ? error.name : "UnknownError" } }, 503);
  }
}
