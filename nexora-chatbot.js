(() => {
  // Same-origin Cloudflare Pages Functions. An optional override is useful for local staging.
  const configuredBase = window.NEXORA_CHAT_API_BASE || "";
  const API_BASE = configuredBase.endsWith("/") ? configuredBase.slice(0, -1) : configuredBase;
  const api = (path) => API_BASE + "/api" + path;
  const root = document.createElement("div");
  root.innerHTML = `
    <button class="nx-chat-launcher" type="button" aria-label="Open Nexora AI assistant" title="Chat with Nexora AI" aria-expanded="false" aria-controls="nx-chat-panel">
      <span class="nx-chat-dot" aria-hidden="true"></span>
      <span class="nx-chat-teaser" aria-hidden="true">Got a project idea? <b>Chat with AI</b></span>
      <svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 5v5M20.5 5h7" /><rect x="8" y="12" width="32" height="27" rx="9"/><path d="M15 39v4M33 39v4M8 23H4v9h4M40 23h4v9h-4"/><path d="M17 24h.1M31 24h.1" stroke-width="3.8"/><path d="M18 31c1.7 1.8 3.7 2.7 6 2.7s4.3-.9 6-2.7"/></svg>
    </button>
    <section class="nx-chat-panel" id="nx-chat-panel" aria-label="Nexora AI assistant">
      <header class="nx-chat-head"><div class="nx-chat-avatar">N.</div><div class="nx-chat-headcopy"><strong>Nexora AI Assistant</strong><small>Business websites · Web apps · Custom software</small></div><button class="nx-chat-close" type="button" aria-label="Close chat">×</button></header>
      <div class="nx-chat-messages" aria-live="polite"><div class="nx-chat-bubble bot">Hi! Welcome to Nexora Technologies. 👋\n\nI’d be happy to help with your project. First, what name should I call you?</div></div>
      <div class="nx-chat-typing nx-chat-hidden">Nexora AI is typing…</div>
      <div class="nx-chat-compose"><textarea rows="1" maxlength="1200" aria-label="Your message" placeholder="Describe what you need…"></textarea><button class="nx-chat-send" type="button" aria-label="Send message">➤</button></div>
      <p class="nx-chat-consent">By sharing your contact number and completing this chat, you agree that Nexora Technologies may save your enquiry details and share them with its team to respond. <a href="/privacy-policy.html" target="_blank" rel="noopener noreferrer">Privacy Policy</a>. Please don't share passwords or payment details.</p>
      <div class="nx-chat-confirm nx-chat-hidden"><div class="nx-chat-status" role="status" aria-live="polite"></div><button type="button" class="nx-chat-submit" hidden>Try again</button></div>
    </section>`;
  document.body.append(root);
  const dotStyle=document.createElement("style");
  dotStyle.textContent=".nx-chat-teaser{position:absolute;right:70px;top:50%;transform:translateY(-50%);width:max-content;max-width:min(230px,calc(100vw - 110px));padding:9px 12px;border:1px solid rgba(111,220,255,.28);border-radius:12px;background:#071a30;color:#f3f8ff;font:600 12px/1.35 system-ui,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.28);white-space:nowrap;animation:nx-chat-teaser-in .45s ease-out both;pointer-events:none}.nx-chat-teaser b{display:block;margin-top:2px;color:#66dcf4;font-size:11px}.nx-chat-teaser.is-hidden{display:none}@keyframes nx-chat-teaser-in{from{opacity:0;transform:translate(8px,-50%)}to{opacity:1;transform:translate(0,-50%)}}.nx-chat-dot{position:absolute;top:2px;right:2px;width:12px;height:12px;border-radius:50%;background:#ef4444;border:2px solid #fff;box-shadow:0 0 0 2px rgba(239,68,68,.18);animation:nx-chat-dot-pulse 1.6s ease-in-out infinite;z-index:2;pointer-events:none}.nx-chat-dot.is-hidden{display:none}@keyframes nx-chat-dot-pulse{0%,100%{transform:scale(1);box-shadow:0 0 0 2px rgba(239,68,68,.18)}50%{transform:scale(1.12);box-shadow:0 0 0 6px rgba(239,68,68,0)}}@media(prefers-reduced-motion:reduce){.nx-chat-dot,.nx-chat-teaser{animation:none!important}}";
  root.append(dotStyle);
  const launcher=root.querySelector(".nx-chat-launcher"),panel=root.querySelector(".nx-chat-panel"),close=root.querySelector(".nx-chat-close");
  const messagesEl=root.querySelector(".nx-chat-messages"),input=root.querySelector("textarea"),send=root.querySelector(".nx-chat-send"),typing=root.querySelector(".nx-chat-typing");
  const confirmBox=root.querySelector(".nx-chat-confirm"),submit=root.querySelector(".nx-chat-submit"),status=root.querySelector(".nx-chat-status");
  let messages=[],lead={},ready=false,busy=false,submitted=false,submissionKey=crypto.randomUUID();
  // Only the six approved template fields are required. Business/brand name and budget are optional.
  const fields=["name","businessType","requirement","features","timeline","phone"];
  function addBubble(text,role){const el=document.createElement("div");el.className="nx-chat-bubble "+role;el.textContent=text;messagesEl.append(el);messagesEl.scrollTop=messagesEl.scrollHeight;}
  function showSubmissionStatus(){confirmBox.classList.remove("nx-chat-hidden");}
  function hideSubmissionStatus(){confirmBox.classList.add("nx-chat-hidden");submit.hidden=true;submit.disabled=false;status.textContent="";}
  function setBusy(value){busy=value;send.disabled=value||submitted;typing.classList.toggle("nx-chat-hidden",!value);}
  launcher.addEventListener("click",()=>{root.querySelector(".nx-chat-dot")?.classList.add("is-hidden");root.querySelector(".nx-chat-teaser")?.classList.add("is-hidden");panel.classList.add("is-open");launcher.setAttribute("aria-expanded","true");input.focus();});
  close.addEventListener("click",()=>{panel.classList.remove("is-open");launcher.setAttribute("aria-expanded","false");});
  async function sendMessage(){
    const text=input.value.trim();if(!text||busy||submitted)return;
    addBubble(text,"user");messages.push({role:"user",content:text});messages=messages.slice(-12);input.value="";hideSubmissionStatus();ready=false;setBusy(true);
    try{
      const response=await fetch(api("/chat"),{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({messages,lead})});
      const data=await response.json();if(!response.ok)throw new Error(data.error||"Unable to reach the assistant.");
      lead={...lead,...(data.lead||{})};const reply=data.reply||"Could you tell me a little more?";messages.push({role:"assistant",content:reply});messages=messages.slice(-12);addBubble(reply,"bot");
      ready=data.readyForSubmission===true&&fields.every(key=>String(lead[key]||"").trim());
    }catch(error){addBubble(error.message||"The assistant is temporarily unavailable. Please try again.","bot");}
    finally{setBusy(false);input.focus();if(ready)submitLead();}
  }
  async function submitLead(){
    if(busy||(!ready&&!submitted))return;
    setBusy(true);submit.disabled=true;
    try{
      const response=await fetch(api("/leads"),{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({lead,consent:true,idempotencyKey:submissionKey})});
      const data=await response.json();if(!response.ok)throw new Error(data.error||"Unable to submit your enquiry.");
      submitted=true;ready=false;
      addBubble("Thanks, "+(lead.name||"there")+"! We’ve received your details. Our Nexora Technologies team will review your requirements and contact you within 24 hours. We look forward to helping you bring your idea to life! 😊","bot");
      hideSubmissionStatus();
      // A successful lead submission is the end of this conversation. Remove the composer
      // so visitors cannot type or send messages into a completed chat.
      root.querySelector(".nx-chat-compose")?.remove();
      root.querySelector(".nx-chat-consent")?.remove();
      typing.classList.add("nx-chat-hidden");
      addBubble("This conversation has ended. Thank you for contacting Nexora Technologies. 😊","bot");
      submissionKey=crypto.randomUUID();
    }catch(error){
      status.textContent="We couldn’t send your enquiry just now. Please try again.";
      confirmBox.classList.remove("nx-chat-hidden");submit.hidden=false;submit.textContent="Try again";submit.disabled=false;
    }finally{setBusy(false);}
  }
  send.addEventListener("click",sendMessage);
  input.addEventListener("keydown",event=>{if(event.key==="Enter"&&!event.shiftKey){event.preventDefault();sendMessage();}});
  submit.addEventListener("click",submitLead);
})();