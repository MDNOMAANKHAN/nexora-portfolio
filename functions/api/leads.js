import {json} from "../_lib/admin-auth.js";
const clean=(v,n)=>String(v??"").trim().slice(0,n);
export async function onRequestPost({request,env}){
 if(!env.DB||!env.SESSION_SECRET)return json({error:"Enquiry service is unavailable. Please contact Nexora on WhatsApp."},503);
 if(!(request.headers.get("Content-Type")||"").includes("application/json"))return json({error:"Unsupported content type"},415);
 let d;try{d=await request.json()}catch{return json({error:"Invalid request"},400)}
 const name=clean(d.name,100),business=clean(d.business,120),phone=clean(d.phone,20),email=clean(d.email,160),budget=clean(d.budget,80),project=clean(d.project,120),details=clean(d.details,1500);
 if(!name||!business||!phone||!project||d.privacyConsent!==true)return json({error:"Complete the required fields and privacy consent."},400);
 if(!/^[+0-9() .-]{7,20}$/.test(phone))return json({error:"Enter a valid contact number."},400);
 if(email){const at=email.indexOf("@");if(at<1||email.indexOf(".",at+2)<0||email.includes(" "))return json({error:"Enter a valid email address."},400);}
 const ip=request.headers.get("CF-Connecting-IP")||"unknown";
 const key=await crypto.subtle.importKey("raw",new TextEncoder().encode(env.SESSION_SECRET),{name:"HMAC",hash:"SHA-256"},false,["sign"]);
 const digest=await crypto.subtle.sign("HMAC",key,new TextEncoder().encode(ip));
 const ipHash=Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,"0")).join("");
 const recent=await env.DB.prepare("SELECT COUNT(*) n FROM leads WHERE ip_hash=? AND created_at>datetime('now','-10 minutes')").bind(ipHash).first();
 if(Number(recent?.n||0)>=5)return json({error:"Too many enquiries. Please try again later."},429);
 const result=await env.DB.prepare("INSERT INTO leads(name,business,phone,email,budget,project,details,status,source,ip_hash) VALUES(?,?,?,?,?,?,?,'new','website-form',?)").bind(name,business,phone,email,budget,project,details,ipHash).run();
 return json({ok:true,id:result.meta?.last_row_id||null},201);
}