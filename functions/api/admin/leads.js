import {admin,json,denied} from "../../_lib/admin-auth.js";
export async function onRequestGet({request,env}){
 if(!await admin(request,env))return denied();
 if(!env.DB)return json({error:"D1 binding DB is missing"},503);
 const {results=[]}=await env.DB.prepare("SELECT id,name,business,business_type,phone,email,budget,requirement,timeline,features,details,status,created_at,source,notification_status FROM leads ORDER BY created_at DESC LIMIT 200").all();
 return json({leads:results});
}
export async function onRequestPatch({request,env}){
 if(!await admin(request,env))return denied();
 if(!env.DB)return json({error:"D1 binding DB is missing"},503);
 let d;try{d=await request.json()}catch{return json({error:"Invalid JSON"},400)}
 const id=String(d.id||"").trim(),status=String(d.status||"");
 if(!/^[a-f0-9-]{36}$/i.test(id)||!["new","contacted","qualified","won","lost"].includes(status))return json({error:"Invalid update"},400);
 await env.DB.prepare("UPDATE leads SET status=?,updated_at=CURRENT_TIMESTAMP WHERE id=?").bind(status,id).run();
 return json({ok:true});
}
