(() => {
  const fields = [
    ["name","What's your name?"],
    ["business","What's your business or organisation called?"],
    ["businessType","What type of business do you run?"],
    ["requirement","What would you like Nexora to build?"],
    ["budget","What's your estimated project budget?"],
    ["timeline","When would you like the project completed?"],
    ["phone","What's the best contact number to reach you?"],
    ["features","Which features would you like? You can mention multiple."]
  ];
  const lead = {};
  let step = 0, busy = false, reviewShown = false;
  const history = [];
  const launch = document.querySelector(".nx-chat-launch");
  const panel = document.querySelector(".nx-chat-panel");
  const log = document.querySelector(".nx-chat-log");
  const form = document.querySelector(".nx-chat-compose");
  const input = document.querySelector("#nx-chat-input");
  const quick = document.querySelector(".nx-chat-quick");
  if (!launch || !panel || !log || !form || !input) return;

  const add = (text, role="assistant", extra="") => {
    const node = document.createElement("div");
    node.className = "nx-chat-msg " + role + (extra ? " " + extra : "");
    node.textContent = text;
    log.append(node); log.scrollTop = log.scrollHeight;
    return node;
  };
  const askCurrent = () => add(fields[step][1] + " (" + (step+1) + " of 8)");
  const open = () => {
    panel.setAttribute("aria-hidden","false");
    launch.setAttribute("aria-expanded","true");
    if (!log.childElementCount) {
      add("Hello! Welcome to Nexora Technologies. I'm your AI assistant. I can answer questions about our services and help you prepare a project enquiry.");
      add("To get started, " + fields[0][1] + " (1 of 8)");
      input.focus();
    }
  };
  const close = () => { panel.setAttribute("aria-hidden","true"); launch.setAttribute("aria-expanded","false"); };
  launch.addEventListener("click", () => panel.getAttribute("aria-hidden")==="false" ? close() : open());
  panel.querySelector(".nx-chat-close").addEventListener("click", close);
  panel.querySelectorAll("[data-quick]").forEach(btn => btn.addEventListener("click", () => { input.value=btn.dataset.quick; form.requestSubmit(); }));
  const isValid = (key,value) => {
    if (!value || value.length < 2) return false;
    if (key==="phone") { const digits=value.replace(/\D/g,""); return digits.length>=10 && digits.length<=15; }
    return value.length <= 1200;
  };
  const showReview = () => {
    reviewShown=true;
    const labels=["Name","Business","Business type","Requirement","Budget","Timeline","Phone","Features"];
    const values=Object.values(lead);
    const review=document.createElement("div"); review.className="nx-chat-review";
    const heading=document.createElement("strong"); heading.textContent="Please review your enquiry"; review.append(heading);
    labels.forEach((label,i)=>{const line=document.createElement("label");line.style.cssText="display:grid;gap:4px;color:#9fc4e5;font-size:10px";line.textContent=label;const edit=document.createElement("input");edit.value=lead[fields[i][0]];edit.maxLength=1200;edit.setAttribute("aria-label","Edit "+label);edit.style.cssText="width:100%;padding:8px;border:1px solid rgba(131,179,226,.24);border-radius:8px;background:#0b1c30;color:#eff8ff;font:inherit;font-size:11px";edit.addEventListener("input",()=>{lead[fields[i][0]]=edit.value.trim();});line.append(edit);review.append(line);});
    const consent=document.createElement("label");
    const check=document.createElement("input");check.type="checkbox";check.id="nx-chat-consent";
    const text=document.createElement("span");text.textContent="I agree that Nexora Technologies may use these details to respond to my enquiry, as described in the Privacy Policy.";
    consent.append(check,text);review.append(consent);
    const submit=document.createElement("button");submit.type="button";submit.textContent="Confirm and submit enquiry";
    submit.addEventListener("click",async()=>{
      if(!check.checked){add("Please tick the privacy consent box before submitting.","assistant","error");return;}
      submit.disabled=true;submit.textContent="Submitting…";
      try{
        const response=await fetch("/api/leads",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...lead,consent:true})});
        const data=await response.json();
        if(!response.ok) throw new Error(data.error||"Submission failed");
        add("Thank you! Your enquiry has been saved. Our team can follow up with you on WhatsApp or phone. Reference: "+data.leadId);
        if(data.whatsapp==="sent") add("Nexora has also received a WhatsApp notification.");
        else if(data.whatsapp==="not_configured") add("Your enquiry is saved, but the WhatsApp notification connection still needs configuration.");
        review.remove(); quick.hidden=true; form.hidden=true;
      }catch(error){add(error.message||"We couldn't submit your enquiry. Please try again.","assistant","error");submit.disabled=false;submit.textContent="Try submitting again";}
    });
    review.append(submit);log.append(review);log.scrollTop=log.scrollHeight;
    add("You can edit any field directly above. Tick the privacy consent box when you are ready, then confirm.");
  };
  const askAI = async text => {
    history.push({role:"user",content:text});
    try{
      const response=await fetch("/api/chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({messages:history})});
      const data=await response.json();if(!response.ok)throw new Error(data.error||"AI unavailable");
      history.push({role:"assistant",content:data.reply});add(data.reply);
    }catch(e){add("I can't reach the AI assistant right now. You can still continue your project enquiry, or contact us on WhatsApp at +91 73308 04540.","assistant","error");}
  };
  form.addEventListener("submit",async event=>{
    event.preventDefault();if(busy||reviewShown)return;
    const value=input.value.trim();if(!value)return;
    input.value="";add(value,"user");
    if(step<8 && (value.includes("?") || /^(how|what|which|can|do|does|is|are|will|when|where|why)\b/i.test(value) || /(tell me about|explain|pricing|price|services|how much|what do you|can you|do you offer|talk to someone|human support)/i.test(value))){
      await askAI(value);
      askCurrent();
      return;
    }
    if(step<8){
      const key=fields[step][0];
      if(!isValid(key,value)){add(key==="phone"?"Please enter a valid phone number, including the area or country code.":"Please provide a little more detail so we can record this accurately.");return;}
      lead[key]=value;step++;
      if(step<8){askCurrent();return;}
      add("Thanks. I have all eight project details. Please review them below before submitting.");
      showReview();return;
    }
    await askAI(value);
  });
  const whatsapp=document.createElement("a");
  whatsapp.href="https://wa.me/917330804540?text="+encodeURIComponent("Hi Nexora Technologies, I'd like to speak with your team.");
  whatsapp.target="_blank";whatsapp.rel="noopener noreferrer";whatsapp.textContent="Talk to Nexora on WhatsApp";
  whatsapp.style.cssText="display:block;padding:0 14px 12px;color:#80d9ff;font-size:11px;text-decoration:none";
  panel.append(whatsapp);
})();