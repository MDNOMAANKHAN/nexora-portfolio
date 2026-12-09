import { handleChat, json, sameOrigin } from "../_lib/nexora-ai.js";
export async function onRequestOptions({ request }) {
  if (!sameOrigin(request)) return json({ error: "Origin not allowed." }, 403);
  return new Response(null, { status: 204, headers: { "Allow": "POST, OPTIONS", "Vary": "Origin" } });
}
export async function onRequestPost({ request, env }) {
  return handleChat(request, env);
}
