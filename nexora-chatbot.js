(() => {
  // Same-origin Cloudflare Pages Functions. An optional override is useful for local staging.
  const configuredBase = window.NEXORA_CHAT_API_BASE || "";
  const API_BASE = configuredBase.endsWith("/") ? configuredBase.slice(0, -1) : configuredBase;
  const api = (path) => API_BASE + "/api" + path;
  const root = document.createElement("div");
  root.innerHTML = `
    <button class="nx-chat-launcher" type="button" aria-label="Open Nexora AI assistant" title="Chat with Nexora AI" aria-expanded="false" aria-controls="nx-chat-panel">
      <svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 5v5M20.5 5h7" /><rect x="8" y="12" width="32" height="27" rx="9"/><path d="M15 39v4M33 39v4M8 23H4v9h4M40 23h4v9h-4"/><path d="M17 24h.1M31 24h.1" stroke-width="3.8"/><path d="M18 31c1.7 1.8 3.7 2.7 6 2.7s4.3-.9 6-2.7"/></svg>
    </button>
    <section class="nx-chat-panel" id="nx-chat-panel" aria-label="Nexora AI assistant">
      <header class="nx-chat-head"><div class="nx-chat-avatar">N.</div><div class="nx-chat-headcopy"><strong>Nexora AI Assistant</strong><small>Business websites · Web apps · Custom software</small></div><button class="nx-chat-close" type="button" aria-label="Close chat">×</button></header>
      <div class="nx-chat-messages" aria-live="polite"><div class="nx-chat-bubble bot">Hi! Welcome to Nexora Technologies. 👋\n\nI’d be happy to help with your project. First, what name should I call you?</div></div>
      <div class="nx-chat-typing nx-chat-hidden">Nexora AI is typing…</div>
      <div class="nx-chat-compose"><textarea rows="1" maxlength="1200" aria-label="Your message" placeholder="Describe what you need…"></textarea><button class="nx-chat-send" type="button" aria-label="Send message">➤</button></div>
      <p class="nx-chat-consent">Please don't share passwords, payment details or sensitive personal information. Nothing is saved until you give permission.</p>
      <div class="nx-chat-confirm nx-chat-hidden"><strong>Your enquiry is ready</strong><p class="nx-chat-review-note">May Nexora Technologies save these details and share this enquiry with its team via WhatsApp so they can respond?</p><label><input type="checkbox" class="nx-chat-consent-check"> Yes, I agree to save and share my enquiry. <a href="/privacy-policy.html" target="_blank" rel="noopener noreferrer">Privacy Policy</a>.</label><button type="button" class="nx-chat-submit" hidden>Retry WhatsApp notification</button><div class="nx-chat-status" role="status" aria-live="polite"></div></div>
    </section>`;
  document.body.append(root);
  const launcher=root.querySelector(".nx-chat-launcher"),panel=root.querySelector(".nx-chat-panel"),close=root.querySelector(".nx-chat-close");
  const messagesEl=root.querySelector(".nx-chat-messages"),input=root.querySelector("textarea"),send=root.querySelector(".nx-chat-send"),typing=root.querySelector(".nx-chat-typing");
  const confirmBox=root.querySelector(".nx-chat-confirm"),consent=root.querySelector(".nx-chat-consent-check"),submit=root.querySelector(".nx-chat-submit"),status=root.querySelector(".nx-chat-status");
  let messages=[],lead={},ready=false,busy=false,submitted=false,submissionKey=crypto.randomUUID();
  const fields=["name","business","businessType","requirement","budget","timeline","phone","features"];
  function addBubble(text,role){const el=document.createElement("div");el.className="nx-chat-bubble "+role;el.textContent=text;messagesEl.append(el);messagesEl.scrollTop=messagesEl.scrollHeight;}
  function showConsent(){confirmBox.classList.remove("nx-chat-hidden");}
  function hideConsent(){confirmBox.classList.add("nx-chat-hidden");consent.checked=false;consent.disabled=false;submit.hidden=true;submit.disabled=false;status.textContent="";}
  function setBusy(value){busy=value;send.disabled=value;typing.classList.toggle("nx-chat-hidden",!value);}
  launcher.addEventListener("click",()=>{panel.classList.add("is-open");launcher.setAttribute("aria-expanded","true");input.focus();});
  close.addEventListener("click",()=>{panel.classList.remove("is-open");launcher.setAttribute("aria-expanded","false");});
  async function sendMessage(){
    const text=input.value.trim();if(!text||busy||submitted)return;
    addBubble(text,"user");messages.push({role:"user",content:text});messages=messages.slice(-12);input.value="";hideConsent();ready=false;setBusy(true);
    try{
      const response=await fetch(api("/chat"),{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({messages,lead})});
      const data=await response.json();if(!response.ok)throw new Error(data.error||"Unable to reach the assistant.");
      lead={...lead,...(data.lead||{})};const reply=data.reply||"Could you tell me a little more?";messages.push({role:"assistant",content:reply});messages=messages.slice(-12);addBubble(reply,"bot");
      ready=data.readyForConfirmation===true&&fields.every(key=>String(lead[key]||"").trim());if(ready)showConsent();
    }catch(error){addBubble(error.message||"The assistant is temporarily unavailable. Please try again.","bot");}
    finally{setBusy(false);input.focus();}
  }
  async function submitLead(){
    if(busy||!ready||!consent.checked)return;
    setBusy(true);consent.disabled=true;submit.disabled=true;status.textContent="Saving your enquiry securely…";
    try{
      const response=await fetch(api("/leads"),{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({lead,consent:true,idempotencyKey:submissionKey})});
      const data=await response.json();if(!response.ok)throw new Error(data.error||"Unable to submit your enquiry.");
      if(data.notificationStatus==="sent"){
        status.textContent="Your enquiry has been received successfully.";
        addBubble("Thank you, "+(lead.name||"there")+"! Your enquiry has been successfully submitted. Our Nexora Technologies team will review your requirements and contact you within 24 hours. We look forward to helping you bring your idea to life! 😊","bot");
        submitted=true;ready=false;submit.hidden=true;submissionKey=crypto.randomUUID();
      }else{
        status.textContent="Your enquiry is saved. WhatsApp notification is "+(data.notificationStatus||"pending")+". You can retry below.";
        submit.hidden=false;submit.textContent="Retry WhatsApp notification";submit.disabled=false;consent.disabled=false;
      }
    }catch(error){
      status.textContent=error.message||"Submission failed. Please try again.";
      submit.hidden=false;submit.textContent="Retry submission";submit.disabled=false;consent.disabled=false;
    }finally{setBusy(false);}
  }
  send.addEventListener("click",sendMessage);
  input.addEventListener("keydown",event=>{if(event.key==="Enter"&&!event.shiftKey){event.preventDefault();sendMessage();}});
  consent.addEventListener("change",()=>{if(consent.checked)submitLead();});
  submit.addEventListener("click",submitLead);
})();