import { crmJson, isValidStage, requireCrmAdmin } from "../../_lib/crm-auth.js";

const PAGE_SIZE = 25;

export async function onRequestGet({ request, env }) {
  const auth = await requireCrmAdmin(request, env);
  if (!auth.ok) return auth.response;
  if (!env.LEADS_DB) return crmJson({ error: "Lead database is not configured." }, 503);

  const url = new URL(request.url);
  const page = Math.max(1, Math.min(10000, Number.parseInt(url.searchParams.get("page") || "1", 10) || 1));
  const status = url.searchParams.get("status") || "all";
  const search = (url.searchParams.get("q") || "").trim().slice(0, 100);
  if (status !== "all" && !isValidStage(status)) return crmJson({ error: "Invalid lead status." }, 400);

  const where = [];
  const values = [];
  if (status !== "all") { where.push("crm_status = ?"); values.push(status); }
  if (search) {
    where.push("(name LIKE ? ESCAPE '\\' OR phone LIKE ? ESCAPE '\\' OR business LIKE ? ESCAPE '\\' OR business_name LIKE ? ESCAPE '\\')");
    const escaped = "%" + search.replace(/[\\%_]/g, "\\$&") + "%";
    values.push(escaped, escaped, escaped, escaped);
  }
  const clause = where.length ? " WHERE " + where.join(" AND ") : "";
  try {
    const count = await env.LEADS_DB.prepare("SELECT COUNT(*) AS total FROM leads" + clause).bind(...values).first();
    const stageRows = await env.LEADS_DB.prepare("SELECT crm_status, COUNT(*) AS count FROM leads GROUP BY crm_status").all();
    const stageCounts = Object.fromEntries((stageRows.results || []).map((row) => [row.crm_status, Number(row.count || 0)]));
    const rows = await env.LEADS_DB.prepare(
      "SELECT id, created_at, name, phone, business, business_name, business_type, project_type, requirement, budget, timeline, features, source, notification_status, notification_error, crm_status, crm_notes, follow_up_at, crm_updated_at " +
      "FROM leads" + clause + " ORDER BY created_at DESC LIMIT ? OFFSET ?"
    ).bind(...values, PAGE_SIZE, (page - 1) * PAGE_SIZE).all();
    return crmJson({ ok: true, leads: rows.results || [], total: Number(count?.total || 0), stageCounts, page, pageSize: PAGE_SIZE, admin: auth.email });
  } catch {
    return crmJson({ error: "Lead records could not be loaded. Apply the CRM database migration first." }, 503);
  }
}

export async function onRequestPatch({ request, env }) {
  const auth = await requireCrmAdmin(request, env);
  if (!auth.ok) return auth.response;
  if (!env.LEADS_DB) return crmJson({ error: "Lead database is not configured." }, 503);

  const origin = request.headers.get("Origin");
  if (origin && origin !== new URL(request.url).origin) return crmJson({ error: "Origin not allowed." }, 403);
  if (!(request.headers.get("content-type") || "").toLowerCase().includes("application/json")) return crmJson({ error: "JSON content type required." }, 415);
  let body;
  try {
    if (Number(request.headers.get("content-length") || 0) > 12000) return crmJson({ error: "Request too large." }, 413);
    body = await request.json();
  } catch { return crmJson({ error: "Invalid JSON body." }, 400); }

  const id = typeof body.id === "string" ? body.id.trim().slice(0, 80) : "";
  if (!id) return crmJson({ error: "A lead ID is required." }, 400);
  const fields = [];
  const values = [];
  if (body.status !== undefined) {
    if (!isValidStage(body.status)) return crmJson({ error: "Invalid lead status." }, 400);
    fields.push("crm_status = ?"); values.push(body.status);
  }
  if (body.notes !== undefined) {
    if (typeof body.notes !== "string" || body.notes.length > 5000) return crmJson({ error: "Notes must be 5,000 characters or fewer." }, 400);
    fields.push("crm_notes = ?"); values.push(body.notes.trim());
  }
  if (body.followUpAt !== undefined) {
    if (body.followUpAt !== null && (typeof body.followUpAt !== "string" || !/^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2})?$/.test(body.followUpAt))) return crmJson({ error: "Invalid follow-up date." }, 400);
    fields.push("follow_up_at = ?"); values.push(body.followUpAt || null);
  }
  if (!fields.length) return crmJson({ error: "No changes supplied." }, 400);
  const now = new Date().toISOString();
  fields.push("crm_updated_at = ?");
  values.push(now, id);
  try {
    const result = await env.LEADS_DB.prepare("UPDATE leads SET " + fields.join(", ") + " WHERE id = ?").bind(...values).run();
    if (!result.meta?.changes) return crmJson({ error: "Lead not found." }, 404);
    return crmJson({ ok: true, id, updatedAt: now });
  } catch {
    return crmJson({ error: "Lead could not be updated. Apply the CRM database migration first." }, 503);
  }
}
