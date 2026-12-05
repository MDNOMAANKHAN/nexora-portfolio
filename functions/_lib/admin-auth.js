const te=new TextEncoder();
const b64=a=>btoa(String.fromCharCode(...new Uint8Array(a))).replaceAll("+","-").replaceAll("/","_").replaceAll("=","");
const un64=s=>Uint8Array.from(atob(s.replace(/-/g,"+").replace(/_/g,"/")+"=".repeat((4-s.length%4)%4)),c=>c.charCodeAt(0));
export function cookie(r,n){const p=(r.headers.get("Cookie")||"").split(";").map(x=>x.trim()).find(x=>x.startsWith(n+"="));return p?decodeURIComponent(p.slice(n.length+1)):"";}
export function setCookie(n,v,a){return n+"="+encodeURIComponent(v)+"; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age="+a;}
export function clearCookie(n){return n+"=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0";}
async function signature(s,k){const key=await crypto.subtle.importKey("raw",te.encode(k),{name:"HMAC",hash:"SHA-256"},false,["sign"]);return b64(await crypto.subtle.sign("HMAC",key,te.encode(s)));}
export async function session(email,secret){const p=b64(te.encode(JSON.stringify({email,exp:Math.floor(Date.now()/1000)+28800})));return p+"."+await signature(p,secret);}
export async function admin(r,e){if(!e.SESSION_SECRET||!e.ADMIN_EMAIL)return null;const [p,s,...x]=cookie(r,"nexora_admin").split(".");if(!p||!s||x.length||await signature(p,e.SESSION_SECRET)!==s)return null;try{const d=JSON.parse(new TextDecoder().decode(un64(p)));return d.email===String(e.ADMIN_EMAIL).toLowerCase()&&d.exp>Date.now()/1000?d:null;}catch{return null;}}
export const json=(d,s=200)=>new Response(JSON.stringify(d),{status:s,headers:{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store","X-Content-Type-Options":"nosniff"}});
export const denied=()=>json({error:"Authentication required"},401);