import { ADMIN_EMAIL, clearSessionCookie, crmJson, hashPassword, requireCrmAdmin, requestOriginAllowed, verifyPassword } from "../../_lib/crm-auth.js";
export async function onRequestPatch({request,env}) {
  const auth=await requireCrmAdmin(request,env); if(!auth.ok) return auth.response;
  if(!requestOriginAllowed(request)) return crmJson({error:"Origin not allowed."},403);
  if(!(request.headers.get("content-type")||"").includes("application/json")) return crmJson({error:"JSON content type required."},415);
  let body; try{body=await request.json();}catch{return crmJson({error:"Invalid request."},400);}
  const currentPassword=typeof body.currentPassword==="string"?body.currentPassword:"", newPassword=typeof body.newPassword==="string"?body.newPassword:"";
  if(newPassword.length<12||newPassword.length>256) return crmJson({error:"New password must be at least 12 characters."},400);
  const db=env.LEADS_DB||env.DB;
  try{
    const admin=await db.prepare("SELECT password_salt,password_hash FROM crm_admin_auth WHERE id=1 AND email=?").bind(ADMIN_EMAIL).first();
    if(!admin||!(await verifyPassword(currentPassword,admin.password_salt,admin.password_hash))) return crmJson({error:"Current password is incorrect."},401);
    const credentials=await hashPassword(newPassword);
    await db.prepare("UPDATE crm_admin_auth SET password_salt=?,password_hash=?,password_changed_at=? WHERE id=1").bind(credentials.salt,credentials.hash,new Date().toISOString()).run();
    return crmJson({ok:true,message:"Password changed. Sign in again."},200,{"set-cookie":clearSessionCookie()});
  }catch{return crmJson({error:"Password could not be changed."},503);}
}
