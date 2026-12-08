import { handleLead, json } from "../_lib/nexora-ai.js";
export async function onRequestOptions({ request }) {
  const origin = request.headers.get("Origin");
  if (origin && origin !== new URL(request.url).origin) return json({ error: "Origin not allowed." }, 403);
  return new Response(null, { status: 204, headers: { "Allow": "POST, OPTIONS" } });
}
export async function onRequestPost({ request, env }) {
  return handleLead(request, env);
}
