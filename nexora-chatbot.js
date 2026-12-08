(() => {
  const API_BASE = (window.NEXORA_CHAT_API_BASE || "https://nexora-ai-api.nexora-tech-api.workers.dev").replace(/\/$/, "");
  const api = (path) => API_BASE + path;
  const root = document.createElement("div");
  root.innerHTML = `
    <button class="nx-chat-launcher" type="button" aria-label="Open Nexora AI assistant" title="Chat with Nexora AI" aria-expanded="false" aria-controls="nx-chat-panel">
      <svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 5v5M20.5 5h7" /><rect x="8" y="12" width="32" height="27" rx="9"/><path d="M15 39v4M33 39v4M8 23H4v9h4M40 23h4v9h-4"/><path d="M17 24h.1M31 24h.1" stroke-width="3.8"/><path d="M18 31c1.7 1.8 3.7 2.7 6 2.7s4.3-.9 6-2.7"/></svg>
    </button>
    <section class="nx-chat-panel" id="nx-chat-panel" aria-label="Nexora AI assistant">
      <header class="nx-chat-head"><div class="nx-chat-avatar">N.</div><div class="nx-chat-headcopy"><strong>Nexora AI Assistant</strong><small>Business websites · Web apps · Custom software</small></div><button class="nx-chat-close" type="button" aria-label="Close chat">×</button></header>
      <div class="nx-chat-messages" aria-live="polite"><div class="nx-chat-bubble bot">Hello! Welcome to Nexora Technologies. 👋\n\nTell me what you’re hoping to build or improve. You can share details naturally, in any order—I’ll understand what I can and ask one helpful question at a time.</div></div>
      <div class="nx-chat-typing nx-chat-hidden">Nexora AI is typing…</div>
      <div class="nx-chat-compose"><textarea rows="1" maxlength="1200" aria-label="Your message" placeholder="Describe what you need…"></textarea><button class="nx-chat-send" type="button" aria-label="Send message">➤</button></div>
      <p class="nx-chat-consent">Please don't share passwords, payment details or sensitive personal information. Your enquiry is only saved after you review and confirm it.</p>
      <div class="nx-chat-confirm nx-chat-hidden"><strong>Review your enquiry</strong><div class="nx-chat-summary"></div><label><input type="checkbox" class="nx-chat-consent-check"> I agree that Nexora Technologies may save these details and share this enquiry with its team via WhatsApp to respond. Read the <a href="/privacy-policy.html" target="_blank" rel="noopener noreferrer">Privacy Policy</a>.</label><button type="button" class="nx-chat-submit">Confirm and submit enquiry</button><div class="nx-chat-status" role="status"></div></div>
    </section>`;
  document.body.append(root);
  const launcher=root.querySelector(".nx-chat-launcher"),panel=root.querySelector(".nx-chat-panel"),close=root.querySelector(".nx-chat-close");
  const messagesEl=root.querySelector(".nx-chat-messages"),input=root.querySelector("textarea"),send=root.querySelector(".nx-chat-send"),typing=root.querySelector(".nx-chat-typing");
  const confirmBox=root.querySelector(".nx-chat-confirm"),summary=root.querySelector(".nx-chat-summary"),consent=root.querySelector(".nx-chat-consent-check"),submit=root.querySelector(".nx-chat-submit"),status=root.querySelector(".nx-chat-status");
  let messages=[],lead={},ready=false,busy=false,submissionKey=crypto.randomUUID();
  const fields=[["name","Name"],["business","Business"],["businessType","Business type"],["requirement","Requirement"],["budget","Budget"],["timeline","Timeline"],["phone","Phone"],["features","Features"]];
  function addBubble(text,role){const el=document.createElement("div");el.className="nx-chat-bubble "+role;el.textContent=text;messagesEl.append(el);messagesEl.scrollTop=messagesEl.scrollHeight;}
  function showConfirm(){summary.replaceChildren();fields.forEach(([key,label])=>{const line=document.createElement("div");const strong=document.createElement("b");strong.textContent=label+": ";line.append(strong,document.createTextNode(lead[key]||""));summary.append(line);});confirmBox.classList.remove("nx-chat-hidden");}
  function hideConfirm(){confirmBox.classList.add("nx-chat-hidden");consent.checked=false;status.textContent="";}
  function setBusy(value){busy=value;send.disabled=value;typing.classList.toggle("nx-chat-hidden",!value);}
  launcher.addEventListener("click",()=>{panel.classList.add("is-open");launcher.setAttribute("aria-expanded","true");input.focus();});
  close.addEventListener("click",()=>{panel.classList.remove("is-open");launcher.setAttribute("aria-expanded","false");});
  async function sendMessage(){const text=input.value.trim();if(!text||busy)return;if(!API_BASE){addBubble(text,"user");input.value="";addBubble("The AI connection is being configured. Please use the contact form or WhatsApp link for now.","bot");return;}
    addBubble(text,"user");messages.push({role:"user",content:text});input.value="";hideConfirm();setBusy(true);
    try{const response=await fetch(api("/chat"),{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({messages,lead})});const data=await response.json();if(!response.ok)throw new Error(data.error||"Unable to reach the assistant.");lead={...lead,...(data.lead||{})};const reply=data.reply||"Could you tell me a little more?";messages.push({role:"assistant",content:reply});addBubble(reply,"bot");ready=data.readyForConfirmation===true&&fields.every(([key])=>String(lead[key]||"").trim());if(ready)showConfirm();
    }catch(error){addBubble(error.message||"The assistant is temporarily unavailable. Please try again.","bot");}finally{setBusy(false);input.focus();}
  }
  send.addEventListener("click",sendMessage);input.addEventListener("keydown",event=>{if(event.key==="Enter"&&!event.shiftKey){event.preventDefault();sendMessage();}});
  submit.addEventListener("click",async()=>{if(busy||!ready)return;if(!consent.checked){status.textContent="Please tick the consent box before submitting.";return;}if(!API_BASE){status.textContent="The secure lead connection is not configured yet.";return;}setBusy(true);submit.disabled=true;status.textContent="Submitting securely…";
    try{const response=await fetch(api("/leads"),{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({lead,consent:true,idempotencyKey:submissionKey})});const data=await response.json();if(!response.ok)throw new Error(data.error||"Unable to submit your enquiry.");status.textContent=data.notificationStatus==="sent"?"Saved and sent to the Nexora team on WhatsApp.":"Your enquiry is saved. The WhatsApp notification connection still needs to be configured.";addBubble(data.message||"Thank you. Your enquiry has been received.","bot");submit.textContent="Enquiry submitted";submit.disabled=true;ready=false;submissionKey=crypto.randomUUID();
    }catch(error){status.textContent=error.message||"Submission failed. Please try again.";submit.disabled=false;}finally{setBusy(false);}
  });
})();