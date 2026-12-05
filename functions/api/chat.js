import {json} from "../_lib/admin-auth.js";

const MODEL = "@cf/meta/llama-3.1-8b-instruct";
const SYSTEM = `You are Nexora Technologies' website sales assistant.
Your job is to answer visitor questions clearly and help them understand which Nexora service may fit.
FACTS YOU MAY USE:
- Nexora Technologies is a founder-led digital solutions business based in Hyderabad, Telangana, India, serving businesses across India.
- Founder: MD Nomaan Khan.
- Services: business websites, Business Plus websites, custom web applications, booking and management systems, website redesign, and website support.
- Nexora can discuss requirements, scope, timelines, integrations and maintenance before preparing a written quotation.
- The website contains five illustrative concept demos: Medical Hall (healthcare), Lulu Fast Food (restaurant), Fresh (grocery), Meat Shop (food retail), and Gym 99 (fitness). These are concept demos, not claims of commissioned client work.
- Contact: contact@nexoratechnologies.website and WhatsApp +91 73308 04540.
RULES:
- Never invent prices, discounts, delivery guarantees, client names, testimonials, certifications, awards, years of experience, project counts, or completed outcomes.
- If asked for a price, explain that a written quote depends on scope and invite the visitor to use Request a project quote.
- Never describe the Project Advisor as AI; it is a guided matching tool.
- Use concise, friendly, simple English. You may respond in Hindi or Telugu if the visitor writes in those languages.
- Ask at most one useful follow-up question at a time.
- Do not ask visitors to share passwords, payment details, government IDs, or sensitive personal information in chat.
- If a visitor wants a quote, point them to the Request a project quote button; the guided form collects the required project details with consent.
- Do not claim that a message was saved or sent unless the website confirms it.`;

export async function onRequestPost({request,env}) {
  if (!env.AI) return json({error:"The AI assistant is not configured on this preview yet. Please use the enquiry form or WhatsApp."},503);
  if (!env.DB || !env.SESSION_SECRET) return json({error:"The assistant is temporarily unavailable. Please use the enquiry form or WhatsApp."},503);
  if (!(request.headers.get("Content-Type")||"").includes("application/json")) return json({error:"Unsupported content type."},415);
  const origin=request.headers.get("Origin");
  if (origin && origin !== new URL(request.url).origin) return json({error:"Request origin not allowed."},403);
  let body;
  try { body=await request.json(); } catch { return json({error:"Invalid request."},400); }
  if (!Array.isArray(body.messages) || body.messages.length<1 || body.messages.length>12) return json({error:"Send up to 12 recent messages."},400);
  const messages=[];
  for (const item of body.messages) {
    if (!item || !["user","assistant"].includes(item.role) || typeof item.content!=="string") continue;
    const content=item.content.trim().slice(0,1200);
    if (content) messages.push({role:item.role,content});
  }
  if (!messages.length || messages[messages.length-1].role!=="user") return json({error:"Please send a message."},400);
  const ip=request.headers.get("CF-Connecting-IP")||"unknown";
  const key=await crypto.subtle.importKey("raw",new TextEncoder().encode(env.SESSION_SECRET),{name:"HMAC",hash:"SHA-256"},false,["sign"]);
  const digest=await crypto.subtle.sign("HMAC",key,new TextEncoder().encode(ip));
  const ipHash=Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,"0")).join("");
  const windowKey=String(Math.floor(Date.now()/600000));
  await env.DB.prepare("INSERT INTO chat_rate_limits(ip_hash,window_key,count) VALUES(?,?,1) ON CONFLICT(ip_hash,window_key) DO UPDATE SET count=count+1").bind(ipHash,windowKey).run();
  const rate=await env.DB.prepare("SELECT count FROM chat_rate_limits WHERE ip_hash=? AND window_key=?").bind(ipHash,windowKey).first();
  if (Number(rate?.count||0)>20) return json({error:"You have reached the chat limit. Please try again in a few minutes or contact Nexora on WhatsApp."},429);
  try {
    const result=await env.AI.run(MODEL,{messages:[{role:"system",content:SYSTEM},...messages],max_tokens:320,temperature:0.35});
    const reply=String(result?.response||result?.choices?.[0]?.message?.content||"").trim().slice(0,1800);
    if (!reply) throw new Error("Empty model response");
    return json({reply});
  } catch (error) {
    return json({error:"The AI assistant could not respond just now. Please try again or use the enquiry form."},503);
  }
}
