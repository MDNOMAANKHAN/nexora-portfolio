import {json} from "../_lib/admin-auth.js";
const clean=(v,n)=>String(v??"").trim().slice(0,n);
const validPhone=value=>{const d=value.replace(/\D/g,"");return d.length===10||(d.length===11&&d.startsWith("0"))||(d.length===12&&d.startsWith("91"));};
export async function onRequestPost({request,env}){
 if(!env.DB||!env.SESSION_SECRET)return json({error:"Enquiry service is unavailable. Please contact Nexora on WhatsApp."},503);
 if(!(request.headers.get("Content-Type")||"").includes("application/json"))return json({error:"Unsupported content type"},415);
 const origin=request.headers.get("Origin");if(origin&&origin!==new URL(request.url).origin)return json({error:"Request origin not allowed."},403);
 let d;try{d=await request.json()}catch{return json({error:"Invalid request"},400)}
 const name=clean(d.name,100),business=clean(d.business,120),businessType=clean(d.businessType||d.business_type,120)||"Not specified";
 const requirement=clean(d.requirement||d.project,160),budget=clean(d.budget,80)||"Not specified",timeline=clean(d.timeline,100)||"Not specified";
 const phone=clean(d.phone,20),features=clean(d.features||d.details,1500)||"Not specified",details=clean(d.details,1500),email=clean(d.email,160);
 const consent=d.privacyConsent===true||d.consent===true,source=d.source==="website-chatbot"?"website-chatbot":"website-form";
 if(!name||!business||!requirement||!phone||!consent)return json({error:"Complete the required fields and agree to the privacy notice."},400);
 if(!validPhone(phone))return json({error:"Enter a valid Indian contact number with 10 digits, or include the 91 country code."},400);
 if(email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return json({error:"Enter a valid email address."},400);
 const ip=request.headers.get("CF-Connecting-IP")||"unknown";
 const key=await crypto.subtle.importKey("raw",new TextEncoder().encode(env.SESSION_SECRET),{name:"HMAC",hash:"SHA-256"},false,["sign"]);
 const digest=await crypto.subtle.sign("HMAC",key,new TextEncoder().encode(ip));
 const ipHash=Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,"0")).join("");
 const recent=await env.DB.prepare("SELECT COUNT(*) n FROM leads WHERE ip_hash=? AND created_at>datetime('now','-10 minutes')").bind(ipHash).first();
 if(Number(recent?.n||0)>=5)return json({error:"Too many enquiries. Please try again later."},429);
 const id=crypto.randomUUID();
 await env.DB.prepare("INSERT INTO leads(id,name,business,business_type,requirement,budget,timeline,phone,features,consent,created_at,source,email,details,ip_hash) VALUES(?,?,?,?,?,?,?,?,?,1,CURRENT_TIMESTAMP,?,?,?,?)")
  .bind(id,name,business,businessType,requirement,budget,timeline,phone,features,source,email||null,details||null,ipHash).run();
 return json({ok:true,id},201);
}
