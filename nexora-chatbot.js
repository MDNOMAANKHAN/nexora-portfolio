(() => {
  const toggle=document.getElementById("nexora-chat-toggle");
  const panel=document.getElementById("nexora-chat-panel");
  const form=document.getElementById("nexora-chat-form");
  const input=document.getElementById("nexora-chat-input");
  const messagesEl=document.getElementById("nexora-chat-messages");
  const quoteButton=document.getElementById("nexora-chat-quote");
  const closeButton=document.getElementById("nexora-chat-close");
  if(!toggle||!panel||!form||!input||!messagesEl)return;

  const history=[];
  const fields=[
    ["name","What is your name?"],
    ["business","What is your business or organisation called?"],
    ["businessType","What type of business is it? (For example: retail, healthcare, restaurant, fitness or services.)"],
    ["requirement","What do you need Nexora to build?"],
    ["budget","What is your approximate project budget? You can say “not sure”.",v=>v.length>=2],
    ["timeline","When would you like the project completed?"],
    ["phone","What is the best Indian contact number to reach you on?",v=>{const d=v.replace(/\D/g,"");return d.length===10||(d.length===11&&d.startsWith("0"))||(d.length===12&&d.startsWith("91"));}],
    ["features","Which important features or integrations do you need? You can say “help me decide”.",v=>v.length>=2]
  ];
  let quote=null,fieldIndex=0,waitingConsent=false,busy=false;

  function addMessage(role,text,extraClass=""){
    const item=document.createElement("div");
    item.className="nexora-chat-message "+(role==="user"?"is-user":"is-assistant")+" "+extraClass;
    item.textContent=text;
    messagesEl.append(item);
    messagesEl.scrollTop=messagesEl.scrollHeight;
    return item;
  }
  function setOpen(open){
    panel.hidden=!open;
    toggle.setAttribute("aria-expanded",String(open));
    toggle.setAttribute("aria-label",open?"Close Nexora AI assistant":"Open Nexora AI assistant");
    if(open)input.focus();
  }
  function setBusy(value){busy=value;form.querySelector("button").disabled=value;input.disabled=value;}
  async function askAI(text){
    history.push({role:"user",content:text});
    setBusy(true);
    const pending=addMessage("assistant","Thinking…","is-pending");
    try{
      const response=await fetch("/api/chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({messages:history.slice(-10)})});
      const data=await response.json().catch(()=>({}));
      if(!response.ok)throw new Error(data.error||"The assistant is temporarily unavailable.");
      pending.remove();
      history.push({role:"assistant",content:data.reply});
      addMessage("assistant",data.reply);
    }catch(error){
      pending.remove();
      addMessage("assistant",error.message+" You can still send an enquiry using the form below.");
    }finally{setBusy(false);}
  }
  function startQuote(){
    quote={name:"",business:"",businessType:"",requirement:"",budget:"",timeline:"",phone:"",features:""};
    fieldIndex=0;waitingConsent=false;
    addMessage("assistant","I’ll collect eight details for a project enquiry. You can type “cancel” at any time. "+fields[0][1]);
    input.placeholder="Type your answer…";
    input.focus();
  }
  function cancelQuote(){quote=null;waitingConsent=false;addMessage("assistant","No problem. Ask me anything about Nexora’s services whenever you’re ready.");}
  async function saveQuote(){
    setBusy(true);
    try{
      const response=await fetch("/api/leads",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...quote,privacyConsent:true,source:"website-chatbot"})});
      const data=await response.json().catch(()=>({}));
      if(!response.ok)throw new Error(data.error||"We could not save your enquiry.");
      addMessage("assistant","Thanks — your project enquiry has been saved successfully. Nexora can now follow up using the contact number you provided.");
      const lines=["Hi Nexora Technologies, I have submitted a project enquiry.","","Name: "+quote.name,"Business: "+quote.business,"Business type: "+quote.businessType,"Requirement: "+quote.requirement,"Budget: "+quote.budget,"Timeline: "+quote.timeline,"Phone: "+quote.phone,"Features: "+quote.features];
      const link=document.createElement("a");
      link.className="nexora-chat-whatsapp";
      link.href="https://wa.me/917330804540?text="+encodeURIComponent(lines.join("\n"));
      link.target="_blank";link.rel="noopener noreferrer";link.textContent="Open WhatsApp message";
      messagesEl.append(link);messagesEl.scrollTop=messagesEl.scrollHeight;
      quote=null;waitingConsent=false;
    }catch(error){addMessage("assistant",error.message+" Please try again or use the website enquiry form.");}
    finally{setBusy(false);}
  }
  function handleQuoteAnswer(value){
    const answer=value.trim();
    if(answer.toLowerCase()==="cancel"){cancelQuote();return;}
    if(waitingConsent){
      if(["yes","i agree","agree","ok","okay"].includes(answer.toLowerCase())){
        addMessage("user","Yes, I agree.");
        saveQuote();
      }else{
        addMessage("assistant","I can only save your enquiry if you agree that Nexora may use these details to respond. Type “yes” to agree or “cancel” to stop.");
      }
      return;
    }
    const [key,prompt,validate]=fields[fieldIndex];
    if(validate&&!validate(answer)){addMessage("assistant",key==="phone"?"Please enter a valid Indian number with 10 digits, or include the 91 country code.": "Please add a little more detail.");return;}
    quote[key]=answer;
    addMessage("user",answer);
    fieldIndex++;
    if(fieldIndex<fields.length){addMessage("assistant",fields[fieldIndex][1]);return;}
    waitingConsent=true;
    addMessage("assistant","Before I save this enquiry, do you agree that Nexora Technologies may use these details to respond to your project request? Type “yes” to agree, or “cancel” to stop.");
  }
  toggle.addEventListener("click",()=>setOpen(panel.hidden));
  closeButton?.addEventListener("click",()=>setOpen(false));
  quoteButton?.addEventListener("click",()=>{if(!quote)startQuote();});
  form.addEventListener("submit",async event=>{
    event.preventDefault();
    if(busy)return;
    const value=input.value.trim();
    if(!value)return;
    input.value="";
    if(quote){handleQuoteAnswer(value);return;}
    addMessage("user",value);
    await askAI(value);
  });
  addMessage("assistant","Hi! I’m Nexora’s AI assistant. Ask about websites, custom web apps, booking systems or how we work. If you’re ready, choose “Request a project quote” to share your project details.");
})();
