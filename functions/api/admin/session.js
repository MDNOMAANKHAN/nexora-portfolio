import { crmJson, requireCrmAdmin } from "../../_lib/crm-auth.js";
export async function onRequestGet({ request, env }) {
  const auth = await requireCrmAdmin(request, env);
  return auth.ok ? crmJson({ authenticated: true, email: auth.email }) : crmJson({ authenticated: false }, 401);
}
