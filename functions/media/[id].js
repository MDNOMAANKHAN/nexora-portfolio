import { clean, json } from "../_lib/studio.js";

export async function onRequestGet({ env, params }) {
  if (!env.STUDIO_DB || !env.STUDIO_ASSETS) return json({ error: "Published media is not configured in this environment." }, 503);
  const id = clean(params.id, 100);
  const asset = await env.STUDIO_DB.prepare(
    "SELECT a.r2_key, a.content_type FROM studio_assets a JOIN studio_projects p ON p.id = a.project_id WHERE a.id = ? AND p.status = 'published' AND p.payment_status = 'verified'"
  ).bind(id).first();
  if (!asset || !["image/jpeg", "image/png", "image/webp"].includes(asset.content_type)) return new Response("Not found", { status: 404 });
  const object = await env.STUDIO_ASSETS.get(asset.r2_key);
  if (!object) return new Response("Not found", { status: 404 });
  return new Response(object.body, {
    headers: {
      "content-type": asset.content_type,
      "cache-control": "public, max-age=300, s-maxage=1800",
      "x-content-type-options": "nosniff",
      "cross-origin-resource-policy": "same-origin",
      "content-security-policy": "default-src 'none'; sandbox"
    }
  });
}
