import { clearSessionCookie, crmJson, requestOriginAllowed } from "../../_lib/crm-auth.js";
export async function onRequestPost({ request }) {
  if (!requestOriginAllowed(request)) return crmJson({ error: "Origin not allowed." }, 403);
  return crmJson({ ok: true }, 200, { "set-cookie": clearSessionCookie() });
}
