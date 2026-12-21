import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
const read=p=>readFile(new URL(p,import.meta.url),"utf8");
const auth=await read("../functions/_lib/crm-auth.js"),api=await read("../functions/api/admin/leads.js"),login=await read("../functions/api/admin/login.js"),html=await read("../admin/leads.html"),js=await read("../admin/leads.js"),sql=await read("../cloudflare/manual/2026-12-lead-pipeline.sql"),design=await read("../docs/design-mode-workflow.md");
assert.match(auth,/PBKDF2/);assert.match(auth,/__Host-nexora_crm_session/);assert.match(auth,/HttpOnly; Secure; SameSite=Strict/);assert.match(auth,/crypto\\.subtle\\.verify/);
assert.match(api,/onRequestGet/);assert.match(api,/onRequestPatch/);assert.match(api,/requireCrmAdmin/);assert.match(api,/follow_up_at/);
assert.match(login,/CRM_INITIAL_PASSWORD/);assert.match(login,/crm_login_attempts/);assert.match(html,/noindex,nofollow/);assert.match(js,/\\/api\\/admin\\/leads/);
assert.match(sql,/crm_status/);assert.match(sql,/crm_admin_auth/);assert.match(sql,/notification_error/);assert.match(design,/SandeepBaskaran\\/design-mode/);
console.log("Nexora CRM and Design Mode source smoke passed.");
