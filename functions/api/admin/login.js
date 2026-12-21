import { ADMIN_EMAIL, crmJson, createSessionCookie, hashPassword, hashIp, requestOriginAllowed, verifyPassword } from "../../_lib/crm-auth.js";
const WINDOW_SECONDS=900, MAX_ATTEMPTS=8;
export async function onRequestPost({request,env}) {
  if(!requestOriginAllowed(request)) return crmJson({error:"Origin not allowed."},403);
  const db=env.LEADS_DB||env.DB;
  if(!db||!env.CRM_SESSION_SECRET) return crmJson({error:"Administrator sign-in is not configured."},503);
  if(!(request.headers.get("content-type")||"").includes("application/json")) return crmJson({error:"JSON content type required."},415);
  let body; try { if(Number(request.headers.get("content-length")||0)>3000) return crmJson({error:"Request too large."},413); body=await request.json(); } catch { return crmJson({error:"Invalid sign-in request."},400); }
  const email=String(body.email||"").trim().toLowerCase(), password=typeof body.password==="string"?body.password:"";
  if(email!==ADMIN_EMAIL||!password||password.length>256) return crmJson({error:"Email or password is incorrect."},401);
  try {
    const ipHash=await hashIp(request.headers.get("CF-Connecting-IP")||"unknown",env), now=Math.floor(Date.now()/1000);
    await db.prepare("INSERT INTO crm_login_attempts (ip_hash,window_started_at,attempts) VALUES (?,?,1) ON CONFLICT(ip_hash) DO UPDATE SET attempts=CASE WHEN window_started_at<? THEN 1 ELSE attempts+1 END, window_started_at=CASE WHEN window_started_at<? THEN excluded.window_started_at ELSE window_started_at END").bind(ipHash,now,now-WINDOW_SECONDS,now-WINDOW_SECONDS).run();
    const throttle=await db.prepare("SELECT attempts,window_started_at FROM crm_login_attempts WHERE ip_hash=?").bind(ipHash).first();
    if(Number(throttle?.attempts||0)>MAX_ATTEMPTS&&Number(throttle?.window_started_at||0)>=now-WINDOW_SECONDS) return crmJson({error:"Too many sign-in attempts. Wait 15 minutes and try again."},429);
    let admin=await db.prepare("SELECT email,password_salt,password_hash,password_changed_at FROM crm_admin_auth WHERE id=1").first();
    if(!admin) {
      if(!env.CRM_INITIAL_PASSWORD) return crmJson({error:"CRM_INITIAL_PASSWORD is not configured."},503);
      if(password!==env.CRM_INITIAL_PASSWORD) return crmJson({error:"Email or password is incorrect."},401);
      const credentials=await hashPassword(password);
      await db.prepare("INSERT OR IGNORE INTO crm_admin_auth (id,email,password_salt,password_hash,password_changed_at) VALUES (1,?,?,?,?)").bind(ADMIN_EMAIL,credentials.salt,credentials.hash,new Date().toISOString()).run();
      admin=await db.prepare("SELECT email,password_salt,password_hash,password_changed_at FROM crm_admin_auth WHERE id=1").first();
    }
    if(!admin||admin.email!==ADMIN_EMAIL||!(await verifyPassword(password,admin.password_salt,admin.password_hash))) return crmJson({error:"Email or password is incorrect."},401);
    await db.prepare("DELETE FROM crm_login_attempts WHERE ip_hash=?").bind(ipHash).run();
    return crmJson({ok:true,email:ADMIN_EMAIL},200,{"set-cookie":await createSessionCookie(ADMIN_EMAIL,env,admin.password_changed_at)});
  } catch { return crmJson({error:"Sign-in failed. Check CRM schema and secrets."},503); }
}
