import { authenticate, clean, isStaff, json } from "../../../_lib/studio.js";

export async function onRequestGet({ request, env, params }) {
  if (!env.STUDIO_DB || !env.STUDIO_ASSETS) return json({ error: "Studio media storage is not enabled in this environment." }, 503);
  if (request.headers.get("Origin") && request.headers.get("Origin") !== new URL(request.url).origin) {
    return json({ error: "Origin not allowed." }, 403);
  }
  let user;
  try { user = await authenticate(request, env); }
  catch (error) { return json({ error: clean(error?.message, 240) || "Studio authentication failed." }, 401); }
  const id = clean(params.id, 100);
  const asset = await env.STUDIO_DB.prepare(
    "SELECT a.id, a.project_id, a.r2_key, a.content_type, p.owner_user_id, p.status FROM studio_assets a JOIN studio_projects p ON p.id = a.project_id WHERE a.id = ?"
  ).bind(id).first();
  if (!asset || (asset.owner_user_id !== user.id && !isStaff(user))) return new Response("Not found", { status: 404 });
  if (!["image/jpeg", "image/png", "image/webp"].includes(asset.content_type)) return new Response("Unsupported media type", { status: 415 });
  const object = await env.STUDIO_ASSETS.get(asset.r2_key);
  if (!object) return new Response("Media not found", { status: 404 });
  return new Response(object.body, {
    headers: {
      "content-type": asset.content_type,
      "cache-control": "private, max-age=60",
      "x-content-type-options": "nosniff",
      "cross-origin-resource-policy": "same-origin",
      "content-security-policy": "default-src 'none'; sandbox"
    }
  });
}
