(() => {
  const state = { user: null, stats: {}, view: "home", projects: [], selected: null, activePage: 0, aiChat: [], reviews: [], leads: [], leadFilter: "all", leadQuery: "", users: [] };
  const $ = (selector, root = document) => root.querySelector(selector);
  const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (ch) => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" })[ch]);
  const toast = (message) => { const el=$("#toast"); if(!el)return; el.textContent=message; el.classList.add("show"); setTimeout(()=>el.classList.remove("show"),3000); };
  async function request(url, options = {}) {
    const response = await fetch(url, { credentials:"same-origin", ...options, headers:{ ...(options.body ? {"Content-Type":"application/json"} : {}), ...(options.headers||{}) } });
    const data = await response.json().catch(()=>({}));
    if (!response.ok) throw new Error(data.error || "The request could not be completed.");
    return data;
  }
  const studioApi = (path, options) => request("/api/studio/" + path, options);
  const nexoraApi = (path, options) => request("/api/nexora/" + path, options);
  const labelStatus = (value) => '<span class="status '+esc(value)+'">'+esc(String(value||"draft").replace(/_/g," "))+'</span>';
  function showGate(message) { $("#gate").hidden=false; $("#workspace").hidden=true; $("#gate-message").textContent=message; }
  function navItem(view, icon, title) { return '<button class="nav-item '+(state.view===view?"active":"")+'" data-view="'+view+'"><span class="nav-icon">'+icon+'</span>'+title+'</button>'; }
  function renderCustomerShell() {
    $("#gate").hidden = true;
    $("#workspace").hidden = false;
    const email = esc(state.user.email || "");
    const displayName = esc(state.user.display_name || (state.user.email || "there").split("@")[0]);
    $("#workspace").innerHTML =
      '<div class="customer-shell">' +
        '<header class="customer-header">' +
          '<a class="customer-brand" href="/" aria-label="Nexora Technologies home"><span class="customer-brand-mark">N<span>.</span></span><span><strong>NEXORA</strong><small>TECHNOLOGIES</small></span></a>' +
          '<nav class="customer-nav" aria-label="Customer navigation">' +
            '<div class="customer-account-pill"><span class="customer-account-check">✓</span><span><small>YOUR VERIFIED ACCOUNT</small><strong>' + email + '</strong></span></div>' +
            '<button class="btn-secondary" data-view="projects">My websites</button>' +
            '<button class="btn btn-primary" data-action="new-project">＋ Build a website</button>' +
            '<a class="customer-main-link" href="/">Main website ↗</a>' +
            '<a class="logout" href="/cdn-cgi/access/logout">Sign out</a>' +
          '</nav>' +
        '</header>' +
        '<main class="customer-main">' +
          '<section class="customer-welcome">' +
            '<div class="customer-welcome-copy"><span class="eyebrow">YOUR PRIVATE NEXORA WORKSPACE</span>' +
            '<h1 id="customer-page-title">Let’s build your website.</h1>' +
            '<p id="customer-page-copy">Tell Nexora AI about your business in the language you are comfortable with, or use the form.</p></div>' +
            '<div class="customer-identity-card"><span class="customer-identity-avatar">' + esc((state.user.display_name || state.user.email || "N").slice(0,1).toUpperCase()) + '</span><span class="customer-identity-text"><small>SIGNED IN AS</small><strong>' + email + '</strong><em>Private account · Your websites only</em></span><span class="customer-verified-label">✓ Verified</span></div>' +
          '</section>' +
          '<section id="view-content" aria-live="polite"></section>' +
        '</main>' +
      '</div>';
    renderView();
  }
  function renderShell() {
    const user=state.user, staff=["staff","reviewer","owner"].includes(user.role);
    if (!staff) { renderCustomerShell(); return; }
    $("#gate").hidden=true; $("#workspace").hidden=false;
    $("#workspace").innerHTML = '<div class="shell"><aside class="sidebar" id="sidebar"><a href="/" class="brand"><span class="brand-symbol">N<span>.</span></span><span><strong>NEXORA</strong><small>PRIVATE ADMIN / 2.0</small></span></a><div class="side-label">PRIVATE WORKSPACE</div><nav class="nav-list">'+navItem("home","⌂","Overview")+navItem("projects","▦","All websites")+'<div class="side-label">GROWTH</div>'+navItem("leads","◈","Lead command")+navItem("copilot","✳","AI sales copilot")+navItem("whatsapp","⌁","WhatsApp workflows")+navItem("analytics","▥","Analytics")+(["reviewer","owner"].includes(user.role)?'<div class="side-label">OPERATIONS</div>'+navItem("reviews","✓","Review queue"):'')+(user.role==="owner"?navItem("team","♙","Team & access"):'')+'</nav><div class="sidebar-bottom"><div class="user-mini"><span class="avatar">'+esc((user.display_name||user.email).slice(0,1).toUpperCase())+'</span><span><strong>'+esc(user.display_name||user.email)+'</strong><small>'+esc(user.role)+'</small></span></div><a class="logout" href="/cdn-cgi/access/logout">Sign out ↗</a></div></aside><main class="main"><div class="topbar"><div><div class="inline-actions"><button class="btn-secondary mobile-menu" data-action="menu">☰</button><div><h1 id="page-title">Overview</h1><p id="page-subtitle">Your Nexora workspace at a glance.</p></div></div></div><div class="top-actions"><span class="pill"><i class="dot"></i> Private owner / staff access</span><a class="btn-secondary" href="/" target="_blank" rel="noopener">View public website ↗</a></div></div><section id="view-content"></section></main></div>';
    renderView();
  }
  async function loadProjects() { const data=await studioApi("projects"); state.projects=data.projects||[]; }
  function metric(title,value,description) { return '<article class="metric"><small>'+title+'</small><strong>'+Number(value||0).toLocaleString()+'</strong><span>'+description+'</span></article>'; }
  function customerProjectStage(project) {
    const selected = Boolean(project.selected_template_id);
    const hasTemplates = Array.isArray(project.template_options_json)
      ? project.template_options_json.length > 0
      : (() => { try { return JSON.parse(project.template_options_json || "[]").length > 0; } catch { return false; } })();
    if (project.status === "published") return { step: 5, label: "Website published", detail: "Your website is live." };
    if (project.status === "approved") return { step: 5, label: "Approved by Nexora", detail: "Final publishing is next." };
    if (["submitted", "in_review"].includes(project.status)) return { step: 4, label: "Nexora approval", detail: "Your paid website is with our review team." };
    if (project.payment_status === "pending") return { step: 3, label: "Payment verification", detail: "Nexora is checking your UPI reference." };
    if (project.payment_status === "rejected") return { step: 3, label: "Payment needs attention", detail: "Review the payment note and submit a correct UTR." };
    if (project.payment_status === "verified") return { step: 4, label: "Payment verified", detail: "Your project is moving to Nexora review." };
    if (selected) return { step: 3, label: "Design selected", detail: "Your private preview is ready for package payment." };
    if (hasTemplates) return { step: 2, label: "Choose your design", detail: "Three Nexora AI designs are ready to compare." };
    return { step: 2, label: "Website brief", detail: "Your request is saved. Generate your three design options." };
  }
  function projectCard(project) {
    const staff = ["staff","reviewer","owner"].includes(state.user?.role);
    const progress = customerProjectStage(project);
    const markers = [1,2,3,4,5].map(step => '<span class="project-progress-segment '+(step<progress.step?"complete":step===progress.step?"current":"")+'"></span>').join("");
    return '<article class="project-card" data-action="open-project" data-id="'+esc(project.id)+'"><div class="card-row">'+labelStatus(project.status)+'<span class="helper">'+new Date(project.updated_at).toLocaleDateString()+'</span></div><h3 style="margin-top:13px">'+esc(project.name)+'</h3><p>'+esc(project.business_name||project.industry||"Website project")+'</p><div class="card-row"><span class="helper">'+(project.package_type==="dynamic"?"Dynamic website · ₹20,000":"Static website · ₹10,000")+'</span><span class="helper">'+esc(project.requested_slug?"/sites/"+project.requested_slug:"Private preview")+'</span></div>'+(staff?"":'<div class="project-progress"><div class="project-progress-track">'+markers+'</div><div class="project-progress-copy"><strong>'+esc(progress.label)+'</strong><span>'+esc(progress.detail)+'</span></div></div>')+'</article>';
  }
  async function renderHome() {
    await loadProjects();
    const staff=["staff","reviewer","owner"].includes(state.user.role);
    let overview=null;
    if(staff) { try { overview=await nexoraApi("overview"); } catch(error) { toast(error.message); } }
    const total=staff?overview?.leads?.total:state.stats.total;
    const published=staff?overview?.studio?.published:state.stats.published;
    let html='<div class="grid grid-4">'+metric("WEBSITES",state.projects.length,"Your project workspace")+metric("PUBLISHED",published,"Approved websites live")+metric(staff?"TOTAL LEADS":"NEEDS REVIEW",staff?total:state.stats.needs_review,staff?"Lead pipeline":"Projects with Nexora")+metric("YOUR ROLE",1,esc(state.user.role))+'</div>';
    html+='<div class="section-heading"><div><h2>Recent websites</h2><p>Continue editing a draft or track a submitted project.</p></div><button class="btn btn-primary" data-action="new-project">＋ New website</button></div>';
    html+=state.projects.length?'<div class="project-grid">'+state.projects.slice(0,6).map(projectCard).join("")+'</div>':'<div class="empty"><strong>Start your first website</strong>Describe your business, generate a first draft with AI, then edit every section before submitting it to Nexora for review.<br><br><button class="btn btn-primary" data-action="new-project">Create your first website</button></div>';
    if(staff&&overview) html+='<div class="section-heading"><div><h2>Business command snapshot</h2><p>Lead pipeline and website delivery at a glance.</p></div><button class="btn-secondary" data-view="analytics">Open analytics ↗</button></div><div class="grid grid-3">'+metric("NEW LEADS",overview.leads?.new,"Awaiting first contact")+metric("QUALIFIED",overview.leads?.qualified,"Qualified opportunities")+metric("AWAITING REVIEW",overview.studio?.awaiting_review,"Customer websites")+'</div>';
    $("#view-content").innerHTML=html; bindActions();
  }
  async function renderProjects() {
    await loadProjects();
    const staff = ["staff","reviewer","owner"].includes(state.user.role);
    const heading = staff
      ? '<div class="toolbar"><p class="muted">All customer website projects. Open a project to review or manage it.</p><button class="btn btn-primary" data-action="new-project">＋ Create website</button></div>'
      : '<div class="customer-projects-intro"><div><span class="eyebrow">PRIVATE TO ' + esc(state.user.email || "YOUR ACCOUNT").toUpperCase() + '</span><h2>Your website projects</h2><p>Only projects owned by your signed-in account appear here.</p></div><button class="btn btn-primary" data-action="new-project">＋ Build a website</button></div>';
    $("#view-content").innerHTML=heading+(state.projects.length?'<div class="project-grid">'+state.projects.map(projectCard).join("")+'</div>':'<div class="empty"><strong>'+(staff?"No customer websites yet":"Your workspace is ready")+'</strong>'+(staff?"New customer websites will appear here.":"You have no website projects yet. Start with Nexora AI and create your first set of designs.")+'</div>');
    bindActions();
  }
  function createProject() {
    state.aiChat = [];
    state.view = "newProject";
    renderShell();
  }
  function estimateWebsitePackage(goal, features, description) {
    const text = String(description || "").toLowerCase();
    const dynamicFeatureIds = ["online-orders","booking-system","customer-accounts","online-payments","admin-dashboard","inventory","delivery","workflow"];
    const dynamicWords = /\b(order|ordering|orders|checkout|shopping cart|add to cart|e-?commerce|book|booking|appointment|appointments|reservation|reservations|schedule|scheduling|customer login|customer account|user account|sign.?in|portal|payment|payments|payment gateway|pay online|admin dashboard|management dashboard|manage orders|staff dashboard|inventory|stock management)\b/i;
    const dynamic = ["orders","booking","management","application"].includes(goal) ||
      features.some((feature) => dynamicFeatureIds.includes(feature)) || dynamicWords.test(text);
    return {
      packageType: dynamic ? "dynamic" : "static",
      packagePriceInr: dynamic ? 20000 : 10000,
      explanation: dynamic
        ? "Your requirements include an interactive workflow. Nexora recommends the Dynamic Website package."
        : "Your requirements fit an information-led business website. Nexora recommends the Static Website package."
    };
  }
  function updateScopeEstimate() {
    const form = $("#new-site-form");
    if (!form) return;
    const data = new FormData(form);
    const features = data.getAll("features").map(String);
    const estimate = estimateWebsitePackage(String(data.get("goal") || ""), features, String(data.get("description") || "") + " " + String(data.get("services") || ""));
    const price = $("#scope-price");
    const tier = $("#scope-tier");
    const reason = $("#scope-reason");
    if (price) price.textContent = "₹" + estimate.packagePriceInr.toLocaleString("en-IN");
    if (tier) tier.textContent = estimate.packageType === "dynamic" ? "Dynamic Website" : "Static Website";
    if (reason) reason.textContent = estimate.explanation;
  }
  function setCustomerStartMode(mode) {
    const selected = mode === "form" ? "form" : "chat";
    document.querySelectorAll("[data-start-panel]").forEach(panel => { panel.hidden = panel.dataset.startPanel !== selected; });
    document.querySelectorAll("[data-action='start-mode']").forEach(button => button.classList.toggle("active", button.dataset.mode === selected));
  }
  function renderNewProject() {
    const featureChoices = [
      ["online-orders","Online ordering / shopping cart"],
      ["booking-system","Online booking / appointments"],
      ["customer-accounts","Customer sign-in / customer portal"],
      ["online-payments","Online payments / checkout"],
      ["admin-dashboard","Staff or admin dashboard"],
      ["inventory","Inventory / stock management"],
      ["delivery","Delivery / order tracking"],
      ["workflow","Other business workflow automation"]
    ];
    let html = '<div class="toolbar"><p class="muted">Choose how you would like to brief us: chat naturally with Nexora AI or complete the business form yourself.</p></div>';
    html += '<div class="customer-mode-switch"><button class="customer-mode-button active" data-action="start-mode" data-mode="chat">✳ Chat with 24/7 AI</button><button class="customer-mode-button" data-action="start-mode" data-mode="form">▤ Fill in the form</button></div>';
    html += '<section class="panel customer-start-panel ai-chat-card" data-start-panel="chat">' +
      '<div class="ai-chat-heading"><div><span class="eyebrow">NEXORA AI · AVAILABLE 24/7</span><h2>Tell us about your business.</h2><p class="sub">Chat naturally. Nexora AI will ask one question at a time, understand what you need and prepare your website brief.</p></div><span class="ai-agent-avatar">N<span>✳</span></span></div>' +
      '<div class="ai-chat-capabilities"><span>● Online assistant</span><span>Automatic language detection</span><span>Private to your account</span></div>' +
      '<div id="ai-chat-messages" class="ai-chat-messages" aria-live="polite" aria-label="Conversation with Nexora AI"></div>' +
      '<form id="ai-chat-form" class="ai-chat-compose">' +
        '<label class="ai-language-control" for="ai-chat-language"><span>REPLY LANGUAGE</span><select id="ai-chat-language"><option value="auto">Auto-detect my language</option><option value="English">English</option><option value="Hindi">हिन्दी</option><option value="Telugu">తెలుగు</option><option value="Urdu">اردو</option><option value="Tamil">தமிழ்</option><option value="Bengali">বাংলা</option><option value="Arabic">العربية</option><option value="Spanish">Español</option><option value="French">Français</option></select></label>' +
        '<div class="ai-chat-input-row"><textarea id="ai-chat-input" maxlength="1800" rows="2" placeholder="Write in your language… For example, tell us what your business does." required></textarea><button class="btn btn-primary" type="submit"><span>Send</span><b>↑</b></button></div>' +
      '</form>' +
      '<div class="ai-chat-footer"><span>Supports English, Hindi, Telugu, Urdu and more.</span><button class="btn-secondary" id="use-ai-brief" type="button">Use this conversation as my website brief ↗</button></div>' +
    '</section>';
    html += '<form id="new-site-form" class="panel scope-form" data-start-panel="form" hidden>';
    html += '<div class="scope-form-heading"><span class="eyebrow">STEP 01 / YOUR BUSINESS</span><h2>Tell us what you need.</h2><p class="sub">Nexora AI uses these answers to prepare three website design options made for your business.</p></div>';
    html += '<div class="form-grid" style="margin-top:18px">';
    html += '<div class="field"><label for="new-business-name">BUSINESS NAME</label><input id="new-business-name" name="businessName" class="input" maxlength="140" required placeholder="For example, Fresh Fruits & Juices"></div>';
    html += '<div class="field"><label for="new-industry">BUSINESS TYPE</label><select id="new-industry" name="industry" required><option value="">Choose business type</option><option value="restaurant">Restaurant / cafe / food</option><option value="salon">Salon / beauty / spa</option><option value="retail">Retail / shop / store</option><option value="professional">Professional services</option><option value="healthcare">Healthcare / clinic</option><option value="fitness">Fitness / wellness</option><option value="education">Education / coaching</option><option value="service">Local service business</option><option value="other">Other</option></select></div>';
    html += '<div class="field field-full"><label for="new-services">WHAT DO YOU SELL OR PROVIDE?</label><textarea id="new-services" name="services" rows="3" maxlength="1000" required placeholder="List your products, services, menus, treatments or main offers."></textarea></div>';
    html += '<div class="field"><label for="new-audience">WHO ARE YOUR CUSTOMERS?</label><input id="new-audience" name="audience" class="input" maxlength="400" placeholder="For example, families and nearby customers"></div>';
    html += '<div class="field"><label for="new-goal">MAIN WEBSITE GOAL</label><select id="new-goal" name="goal"><option value="presence">Show my business and services</option><option value="enquiries">Get enquiries and WhatsApp leads</option><option value="catalogue">Display products / menu / catalogue</option><option value="orders">Accept online orders</option><option value="booking">Take appointments / reservations</option><option value="management">Manage customers, orders or operations</option></select></div>';
    html += '<div class="field field-full"><label>DO YOU NEED ANY OF THESE FEATURES?</label><div class="scope-feature-grid">';
    html += featureChoices.map(([value,label]) => '<label class="scope-feature"><input type="checkbox" name="features" value="'+value+'"><span>'+label+'</span></label>').join("");
    html += '</div><small>Select every feature you need. Choosing any interactive feature moves the estimate to the dynamic package.</small></div>';
    html += '<div class="field"><label for="new-contact-phone">YOUR PHONE / WHATSAPP NUMBER</label><input id="new-contact-phone" name="contactPhone" class="input" maxlength="24" required placeholder="+91 73308 45400"></div><div class="field"><label for="new-timeframe">WHEN DO YOU NEED IT?</label><select id="new-timeframe" name="timeframe"><option value="As soon as possible">As soon as possible</option><option value="Within 2–4 weeks">Within 2–4 weeks</option><option value="Within 1–2 months">Within 1–2 months</option><option value="Just exploring">Just exploring</option></select></div>';
    html += '<div class="field field-full"><label for="new-description">DESCRIBE THE WEBSITE YOU HAVE IN MIND</label><textarea id="new-description" name="description" rows="4" maxlength="1800" required placeholder="What should visitors see first? What should they be able to do? Mention any special requirements."></textarea></div>';
    html += '<div class="field field-full"><label class="scope-feature"><input type="checkbox" name="contactConsent" value="yes" required><span>I agree that Nexora Technologies may save my enquiry and contact me about this website request via phone or WhatsApp.</span></label></div>';
    html += '</div>';
    html += '<div class="scope-scan-card"><div><span class="eyebrow">NEXORA SCOPE SCANNER</span><strong id="scope-tier">Static Website</strong><p id="scope-reason">Your requirements fit an information-led business website.</p></div><div class="scope-price"><small>PACKAGE PRICE</small><strong id="scope-price">₹10,000</strong><span>One-time website build</span></div></div>';
    html += '<p class="helper" style="margin:12px 0">The scanner classifies the features you select. Domain, hosting, paid third-party services and additional custom integrations are confirmed separately before work begins. No payment is collected on this step.</p>';
    html += '<div class="inline-actions" style="justify-content:flex-end;margin-top:15px"><button class="btn btn-primary" id="create-site-submit" type="submit">✳ Scan requirements & generate 3 templates</button></div>';
    html += '</form>';
    $("#view-content").innerHTML = html;
    $("#new-site-form").addEventListener("input", updateScopeEstimate);
    $("#new-site-form").addEventListener("change", updateScopeEstimate);
    $("#new-site-form").addEventListener("submit", submitNewProject);
    const chatForm = $("#ai-chat-form");
    const transcript = $("#ai-chat-messages");
    const renderMessages = () => {
      if (!transcript) return;
      if (!state.aiChat.length) {
        transcript.innerHTML = '<div class="ai-message assistant"><span class="ai-message-label">NEXORA AI · READY TO HELP</span><p>Hi! Tell me what your business does and what you want your website to achieve. You can write in the language you feel most comfortable using.</p></div>';
      } else {
        transcript.innerHTML = state.aiChat.map(item =>
          '<div class="ai-message ' + (item.role === "assistant" ? "assistant" : "user") + '"><span class="ai-message-label">' +
          (item.role === "assistant" ? "NEXORA AI" : "YOU") + '</span><p>' + esc(item.content) + '</p></div>'
        ).join("");
      }
      transcript.scrollTop = transcript.scrollHeight;
    };
    renderMessages();
    chatForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      const input = $("#ai-chat-input");
      const message = input.value.trim();
      if (!message) return;
      state.aiChat.push({ role: "user", content: message });
      input.value = "";
      renderMessages();
      const button = chatForm.querySelector("button[type=submit]");
      if (button) { button.disabled = true; button.innerHTML = "<span>Thinking…</span><b>⋯</b>"; }
      const typing = document.createElement("div");
      typing.className = "ai-typing";
      typing.textContent = "Nexora AI is thinking…";
      transcript.appendChild(typing);
      transcript.scrollTop = transcript.scrollHeight;
      try {
        const response = await studioApi("assistant", {
          method: "POST",
          body: JSON.stringify({
            message,
            languagePreference: $("#ai-chat-language")?.value || "auto",
            history: state.aiChat.slice(0, -1)
          })
        });
        state.aiChat.push({ role: "assistant", content: response.answer });
        const extracted = response.extracted || {};
        if (extracted.businessName && $("#new-business-name")) $("#new-business-name").value = extracted.businessName;
        if (extracted.industry && $("#new-industry")) $("#new-industry").value = extracted.industry;
        if (extracted.services && $("#new-services")) $("#new-services").value = extracted.services;
        if (extracted.audience && $("#new-audience")) $("#new-audience").value = extracted.audience;
        if (extracted.goal && $("#new-goal")) $("#new-goal").value = extracted.goal;
        if (extracted.description && $("#new-description")) $("#new-description").value = extracted.description;
        if (Array.isArray(extracted.features)) document.querySelectorAll('input[name="features"]').forEach(input => { input.checked = extracted.features.includes(input.value); });
        updateScopeEstimate();
      } catch(error) {
        toast(error.message);
        state.aiChat.push({ role: "assistant", content: "I’m sorry, I couldn’t reach Nexora AI just now. Please try sending your message again." });
      } finally {
        renderMessages();
        if (button) { button.disabled = false; button.innerHTML = "<span>Send</span><b>↑</b>"; }
        input.focus();
      }
    });
    $("#use-ai-brief").addEventListener("click", () => {
      const summary = state.aiChat.map(item => (item.role === "assistant" ? "Nexora AI: " : "Customer: ") + item.content).join("\n");
      const field = $("#new-description");
      if (field) { field.value = summary.slice(0, 1800); field.dispatchEvent(new Event("input", { bubbles: true })); }
      setCustomerStartMode("form");
      toast("Your AI conversation has been added to the website brief. Review it and complete any missing details.");
    });
    bindActions();
  }
  async function submitNewProject(event) {
    event.preventDefault();
    const form = $("#new-site-form");
    if (!form || !form.reportValidity()) return;
    const data = new FormData(form);
    const features = data.getAll("features").map(String);
    const scope = {
      businessName: String(data.get("businessName") || "").trim(),
      industry: String(data.get("industry") || "").trim(),
      services: String(data.get("services") || "").trim(),
      audience: String(data.get("audience") || "").trim(),
      goal: String(data.get("goal") || "presence"),
      features,
      description: String(data.get("description") || "").trim(),
      contactPhone: String(data.get("contactPhone") || "").trim(),
      timeframe: String(data.get("timeframe") || "").trim(),
      contactConsent: data.get("contactConsent") === "yes"
    };
    const button = $("#create-site-submit");
    if (button) { button.disabled = true; button.textContent = "Scanning scope and creating your project…"; }
    try {
      const created = await studioApi("projects", { method: "POST", body: JSON.stringify({ businessName: scope.businessName, industry: scope.industry, scope }) });
      await openProject(created.id);
      await generateSite();
    } catch (error) {
      toast(error.message);
      if (button) { button.disabled = false; button.textContent = "✳ Scan requirements & generate 3 templates"; }
    }
  }
  async function openProject(id) {
    try {
      const data=await studioApi("projects/"+encodeURIComponent(id));
      if (data.project.paymentStatus !== "verified") { try { const paymentData = await studioApi("projects/"+encodeURIComponent(id)+"/payment"); data.payment = paymentData.payment; data.project.paymentStatus = paymentData.paymentStatus; } catch (_) {} }
      state.selected=data; state.activePage=0; state.view="editor"; renderShell();
    } catch(error) { toast(error.message); }
  }
  function currentDocumentFromForm() {
    const doc=JSON.parse(JSON.stringify(state.selected.project.siteDocument));
    const project=state.selected.project;
    project.name=$("#project-name")?.value||project.name;
    project.businessName=$("#business-name")?.value||project.businessName;
    project.industry=$("#industry")?.value||project.industry;
    project.requestedSlug=$("#requested-slug")?.value||"";
    doc.meta.title=project.businessName||project.name;
    doc.meta.description=$("#meta-description")?.value||doc.meta.description||"";
    doc.theme={
      primary:$("#theme-primary")?.value||doc.theme.primary,
      accent:$("#theme-accent")?.value||doc.theme.accent,
      background:$("#theme-background")?.value||doc.theme.background,
      text:$("#theme-text")?.value||doc.theme.text
    };
    const page=doc.pages[state.activePage];
    page.title=$("#page-title-input")?.value||page.title;
    page.sections=Array.from(document.querySelectorAll(".section-editor")).map((card,index)=>({
      id:card.dataset.sectionId||"section-"+(index+1),
      type:card.querySelector("[data-field=type]").value,
      eyebrow:card.querySelector("[data-field=eyebrow]").value,
      heading:card.querySelector("[data-field=heading]").value,
      body:card.querySelector("[data-field=body]").value,
      ctaLabel:card.querySelector("[data-field=ctaLabel]").value,
      ctaHref:card.querySelector("[data-field=ctaHref]").value,
      imageAssetId:card.querySelector("[data-field=imageAssetId]").value,
      items:card.querySelector("[data-field=items]").value.split("\n").map(x=>x.trim()).filter(Boolean)
    }));
    state.selected.project.siteDocument=doc;
    return doc;
  }
  function previewHtml(doc, project) {
    const theme=doc.theme||{};
    const sections=(doc.pages?.[state.activePage]?.sections||[]).map(section=>{
      const items=(section.items||[]).map(x=>'<span>'+esc(x)+'</span>').join("");
      const button=section.ctaLabel?'<a class="ps-cta" href="#">'+esc(section.ctaLabel)+'</a>':"";
      const image=section.imageAssetId?'<img class="ps-image" src="/api/studio/assets/'+esc(section.imageAssetId)+'" alt="'+esc(section.heading||project.businessName||"Business image")+'">':"";
      return '<section class="ps-section '+(section.type==="hero"?"ps-hero":"")+'">'+image+'<div class="ps-eyebrow">'+esc(section.eyebrow||"")+'</div><h2>'+esc(section.heading||"Section heading")+'</h2><p>'+esc(section.body||"Add a short description for your visitors.")+'</p><div class="ps-items">'+items+'</div>'+button+'</section>';
    }).join("");
    return '<div class="preview-site" style="--primary:'+esc(theme.primary)+';--accent:'+esc(theme.accent)+';background:'+esc(theme.background)+';color:'+esc(theme.text)+'"><div class="ps-head">'+esc(project.businessName||project.name)+'</div>'+sections+'<div style="text-align:center;padding:25px;font-size:10px;color:#708199">Website preview · Nexora Studio</div></div>';
  }
  function sectionEditor(section,index) {
    const types=["hero","features","about","services","gallery","testimonials","faq","cta","contact","text"];
    const imageOptions=(state.selected.assets||[]).map(asset=>'<option value="'+esc(asset.id)+'" '+(section.imageAssetId===asset.id?"selected":"")+'>'+esc(asset.file_name)+' ('+esc(asset.content_type)+')</option>').join("");
    return '<article class="section-editor" data-section-id="'+esc(section.id||"section-"+index)+'"><div class="section-top"><strong>SECTION '+String(index+1).padStart(2,"0")+'</strong><button class="btn-danger" data-action="remove-section" data-index="'+index+'">Remove</button></div><div class="section-fields"><div class="field"><label>SECTION TYPE</label><select data-field="type">'+types.map(type=>'<option value="'+type+'" '+(section.type===type?"selected":"")+'>'+type+'</option>').join("")+'</select></div><div class="field"><label>EYEBROW</label><input class="input" data-field="eyebrow" value="'+esc(section.eyebrow)+'" placeholder="A short label"></div><div class="field field-full"><label>HEADING</label><input class="input" data-field="heading" value="'+esc(section.heading)+'" placeholder="Clear, useful headline"></div><div class="field field-full"><label>BODY COPY</label><textarea data-field="body" rows="3" placeholder="Explain the value to your customer">'+esc(section.body)+'</textarea></div><div class="field"><label>BUTTON LABEL</label><input class="input" data-field="ctaLabel" value="'+esc(section.ctaLabel)+'" placeholder="Get in touch"></div><div class="field"><label>BUTTON LINK</label><input class="input" data-field="ctaHref" value="'+esc(section.ctaHref)+'" placeholder="#contact"></div><div class="field field-full"><label>IMAGE (OPTIONAL)</label><select data-field="imageAssetId"><option value="">No image</option>'+imageOptions+'</select></div><div class="field field-full"><label>LIST ITEMS (ONE PER LINE)</label><textarea data-field="items" rows="3" placeholder="Service one&#10;Service two">'+esc((section.items||[]).join("\n"))+'</textarea></div></div></article>';
  }
  function renderTemplateChooser() {
    const project = state.selected.project;
    const scope = project.websiteScope || {};
    const templates = state.selected.templateOptions || [];
    const price = Number(project.packagePriceInr || (project.packageType === "dynamic" ? 20000 : 10000));
    let html = '<div class="customer-step-head"><div><span class="eyebrow">STEP 02 OF 04 · YOUR DESIGN</span><h2>Choose the look that feels right.</h2><p>We created three private website concepts for ' + esc(project.businessName || project.name) + '. Preview each one before choosing.</p></div><button class="btn-secondary" data-action="back-projects">← My websites</button></div>';
    html += '<div class="scope-scan-card"><div><span class="eyebrow">RECOMMENDED PACKAGE</span><strong>' + (project.packageType === "dynamic" ? "Dynamic Website" : "Static Website") + '</strong><p>' + (scope.scannerReasons || []).map(esc).join(" · ") + '</p></div><div class="scope-price"><small>PACKAGE PRICE</small><strong>₹' + price.toLocaleString("en-IN") + '</strong><span>One-time website build</span></div></div>';
    if (templates.length) {
      html += '<div class="template-choice-grid">';
      html += templates.map((template,index) =>
        '<article class="template-choice-card"><div class="template-choice-top"><span class="tag">OPTION 0' + (index+1) + '</span><span class="helper">' + esc(template.direction || "Nexora AI concept") + '</span></div><h3>' + esc(template.name) + '</h3><p>' + esc(template.summary || "A tailored website design direction for your business.") + '</p><div class="template-preview">' + previewHtml(template.document || {}, project) + '</div><button class="btn btn-primary" style="width:100%;margin-top:13px" data-action="choose-template" data-id="' + esc(template.id) + '">Preview this design</button></article>'
      ).join("");
      html += '</div>';
    } else {
      html += '<div class="empty"><strong>Your design options are being prepared</strong>Generate your first three Nexora AI design directions.</div>';
    }
    html += '<section class="panel rebuild-panel"><div><span class="eyebrow">NOT QUITE YOUR STYLE?</span><h3>Ask Nexora AI to try again.</h3><p class="sub">Tell us what to change — for example, brighter colours, a luxury feel, a simpler layout, a stronger product focus or a different language and tone.</p></div><label class="field"><span>WHAT WOULD YOU LIKE US TO CHANGE? (OPTIONAL)</span><textarea id="rebuild-feedback" rows="3" maxlength="900" placeholder="I want a clean white design with warm colours, larger product photos and a more premium look."></textarea></label><div class="rebuild-actions"><span class="helper">You can rebuild the three options before choosing one.</span><button class="btn btn-primary" data-action="generate-site">' + (templates.length ? "↻ Rebuild all 3 designs" : "✳ Generate 3 designs") + '</button></div></section>';
    html += '<p class="helper template-disclaimer">These are private design previews. Features such as live ordering, booking, online payments and customer accounts are implemented and tested separately as part of the agreed package; a visual preview alone does not activate them.</p>';
    $("#view-content").innerHTML = html;
    bindActions();
  }
  async function chooseTemplate(templateId) {
    const projectId = state.selected.project.id;
    try {
      await studioApi("projects/"+projectId+"/select-template", { method:"POST", body:JSON.stringify({templateId}) });
      state.selected = await studioApi("projects/"+projectId);
      state.activePage = 0;
      renderEditor();
      toast("Template selected. Your website editor is ready.");
    } catch (error) { toast(error.message); }
  }
  async function changeTemplate() {
    const projectId = state.selected.project.id;
    try {
      await studioApi("projects/"+projectId+"/unselect-template", { method:"POST", body:"{}" });
      state.selected = await studioApi("projects/"+projectId);
      renderTemplateChooser();
    } catch (error) { toast(error.message); }
  }
  function renderPaymentGate(project) {
    const amount = Number(project.packagePriceInr || (project.packageType === "dynamic" ? 20000 : 10000));
    const upi = "upi://pay?pa=7330804540%40ybl&pn=Nexora%20Technologies&am=" + amount + "&cu=INR&tn=" + encodeURIComponent("Nexora " + project.id);
    const paymentStatus = project.paymentStatus || "unpaid";
    let html = '<div class="customer-step-head"><div><span class="eyebrow">STEP 03 OF 04 · PAYMENT</span><h2>Your design is saved privately.</h2><p class="muted">Pay the package amount and submit your UPI reference. Nexora will verify it before your project enters the approval queue.</p></div><div class="inline-actions">' + (paymentStatus === "pending" ? "" : '<button class="btn-secondary" data-action="change-template">Change / rebuild design</button>') + '<button class="btn-secondary" data-action="back-projects">← My websites</button></div></div>';
    html += '<section class="panel" style="max-width:900px;margin:24px auto;text-align:center"><span class="eyebrow">YOUR SELECTED WEBSITE · PRIVATE PREVIEW</span><h2>' + esc(project.businessName || project.name) + '</h2><p>' + (project.packageType === "dynamic" ? "Dynamic website package" : "Static website package") + '</p><div class="template-preview" style="margin:18px auto;max-height:620px;overflow:auto">' + previewHtml(project.siteDocument || {}, project) + '</div><div class="scope-price" style="margin:20px auto"><small>AMOUNT TO PAY</small><strong>₹' + amount.toLocaleString("en-IN") + '</strong><span>UPI ID: 7330804540@ybl</span></div>';
    if (paymentStatus === "rejected") html += '<div class="notice">Nexora could not verify the previous payment reference. Check the UPI transaction details and submit the correct UTR again.</div>';
    if (paymentStatus === "verified") {
      html += '<div class="notice good">Payment verified. Your website editor is unlocked.</div>';
    } else if (paymentStatus === "pending") {
      html += '<div class="notice">Payment reference submitted. Nexora is verifying your payment. Your editor will unlock after confirmation.</div><p class="helper">Submitted UTR: ' + esc(state.selected.payment?.utr || "Awaiting verification") + '</p><button class="btn-secondary" data-action="refresh-payment">↻ Refresh payment status</button>';
    } else {
      html += '<img alt="UPI payment QR code" width="230" height="230" style="display:block;margin:18px auto;border-radius:14px;background:white;padding:10px" src="https://api.qrserver.com/v1/create-qr-code/?size=230x230&data=' + encodeURIComponent(upi) + '"><p><a class="btn btn-primary" href="' + esc(upi) + '">Open UPI app to pay ₹' + amount.toLocaleString("en-IN") + '</a></p><p class="helper">Scan the QR with any UPI app. Confirm the recipient and amount before paying.</p><form id="payment-utr-form" class="field" style="text-align:left;margin-top:22px"><label for="payment-utr">UPI TRANSACTION REFERENCE / UTR</label><input id="payment-utr" class="input" maxlength="80" required placeholder="Enter the UTR shown in your UPI app"><button class="btn btn-primary" style="width:100%;margin-top:12px" type="submit">I have paid — submit reference</button></form><p class="helper">Submitting a UTR does not automatically confirm payment. Nexora will manually verify the transaction before unlocking your editor.</p>';
    }
    html += '</section>';
    $("#view-content").innerHTML = html;
    const form = $("#payment-utr-form");
    if (form) form.addEventListener("submit", async (event) => {
      event.preventDefault();
      const utr = $("#payment-utr").value.trim();
      const button = form.querySelector("button"); button.disabled = true; button.textContent = "Submitting reference…";
      try {
        await studioApi("projects/" + project.id + "/payment", { method: "POST", body: JSON.stringify({ utr }) });
        state.selected.project.paymentStatus = "pending"; state.selected.payment = { utr };
        renderPaymentGate(state.selected.project); toast("Payment reference submitted. Awaiting Nexora verification.");
      } catch (error) { toast(error.message); button.disabled = false; button.textContent = "I have paid — submit reference"; }
    });
    bindActions();
  }
  function renderEditor() {
    const project=state.selected.project, doc=project.siteDocument;
    if (!project.selectedTemplateId) { renderTemplateChooser(); return; }
    if (!["staff","reviewer","owner"].includes(state.user.role) && project.paymentStatus !== "verified") { renderPaymentGate(project); return; }
    if(!doc.pages?.length) doc.pages=[{id:"home",title:"Home",path:"/",sections:[]}];
    state.activePage=Math.min(state.activePage,doc.pages.length-1);
    const page=doc.pages[state.activePage];
    const latestReview=state.selected.reviews?.[0];
    const locked=["submitted","in_review","approved","published"].includes(project.status);
    let html='<div class="toolbar"><div>'+labelStatus(project.status)+' <span class="helper">'+(project.packageType==="dynamic"?"Dynamic Website · ₹20,000":"Static Website · ₹10,000")+' · Last updated '+new Date(project.updatedAt||Date.now()).toLocaleString()+'</span></div><div class="inline-actions"><button class="btn-secondary" data-action="back-projects">← Websites</button>'+(!locked?'<button class="btn-secondary" data-action="change-template">Change design</button><button class="btn" data-action="save-project">Save draft</button><button class="btn btn-primary" data-action="submit-project">Submit for review</button>':(project.status==="approved"&&state.user.role==="owner"?'<button class="btn btn-primary" data-action="publish-project">Publish website</button>':""))+'</div></div>';
    if(latestReview?.feedback) html+='<div class="notice">Nexora review feedback: '+esc(latestReview.feedback)+'</div>';
    if(project.status==="submitted" || project.status==="in_review") html+='<div class="notice">Payment verified. Your selected website has been automatically submitted to Nexora for approval. We will update this workspace when a decision is made.</div>';
    if(project.status==="approved") html+='<div class="notice good">This version has been approved. Nexora will publish it after final release checks.</div>';
    if(project.status==="published") html+='<div class="notice good">Your website is published: <a target="_blank" rel="noopener" href="/sites/'+esc(project.requestedSlug)+'">/sites/'+esc(project.requestedSlug)+' ↗</a></div>';
    html+='<div class="editor-layout"><section class="panel editor-panel"><h2>Website details</h2><p class="sub">Tell Nexora what this website is for.</p><div class="form-grid" style="margin-top:14px"><div class="field"><label>PROJECT NAME</label><input id="project-name" class="input" value="'+esc(project.name)+'" '+(locked?"disabled":"")+'></div><div class="field"><label>BUSINESS NAME</label><input id="business-name" class="input" value="'+esc(project.businessName)+'" '+(locked?"disabled":"")+'></div><div class="field"><label>INDUSTRY</label><input id="industry" class="input" value="'+esc(project.industry)+'" '+(locked?"disabled":"")+'></div><div class="field"><label>WEBSITE ADDRESS (SLUG)</label><input id="requested-slug" class="input" value="'+esc(project.requestedSlug)+'" placeholder="your-business" '+(locked?"disabled":"")+'></div><div class="field field-full"><label>SEARCH DESCRIPTION</label><input id="meta-description" class="input" value="'+esc(doc.meta.description||"")+'" '+(locked?"disabled":"")+'></div></div>';
    html+='<div class="divider"></div><div class="card-row"><div><h2>Pages and sections</h2><p class="sub">Build each page with sections you can edit.</p></div>'+(!locked?'<button class="btn-secondary" data-action="add-page">＋ Add page</button>':"")+'</div><div class="page-tabs">'+doc.pages.map((p,i)=>'<button class="page-tab '+(i===state.activePage?"active":"")+'" data-action="select-page" data-index="'+i+'">'+esc(p.title||"Page "+(i+1))+'</button>').join("")+'</div><div class="field"><label>PAGE NAME</label><input id="page-title-input" class="input" value="'+esc(page.title)+'" '+(locked?"disabled":"")+'></div>'+page.sections.map((section,index)=>sectionEditor(section,index)).join("")+(!locked?'<button class="btn-secondary" style="margin-top:12px" data-action="add-section">＋ Add section</button>':"");
    html+='<div class="divider"></div><h2>Brand colours</h2><div class="form-grid" style="margin-top:12px">'+[["primary","Primary"],["accent","Accent"],["background","Background"],["text","Text"]].map(([key,title])=>'<div class="field"><label>'+title.toUpperCase()+'</label><input id="theme-'+key+'" class="input" type="color" value="'+esc(doc.theme[key])+'" '+(locked?"disabled":"")+'></div>').join("")+'</div>';
    html+='<div class="divider"></div><div class="card-row"><div><h2>Media library</h2><p class="sub">Upload a photo and attach it to any page section.</p></div><span class="pill">'+(state.selected.assets||[]).length+' files</span></div><div class="grid grid-3" style="margin-top:12px">'+(state.selected.assets||[]).map(asset=>'<div><img src="/api/studio/assets/'+esc(asset.id)+'" alt="'+esc(asset.file_name)+'" style="width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:9px;border:1px solid var(--line)"><p class="helper">'+esc(asset.file_name)+'</p></div>').join("")+'</div>'+(!locked?'<div class="field" style="margin-top:12px"><label>UPLOAD IMAGE (JPG, PNG OR WEBP · MAX 5 MB)</label><input id="asset-upload" class="input" type="file" accept="image/jpeg,image/png,image/webp"></div><button class="btn-secondary" style="margin-top:9px" data-action="upload-asset">Upload to media library</button>':'')+'<p class="helper" style="margin-top:9px">Media uploads require the dedicated Studio Preview R2 bucket. Customer projects do not share files with the public lead system.</p></section>';
    html+='<section><div class="preview-shell"><div class="preview-bar"><span>LIVE WEBSITE PREVIEW</span><span>Desktop / responsive layout</span></div><div class="preview-frame" id="preview-frame">'+previewHtml(doc,project)+'</div></div><div class="panel" style="margin-top:14px"><span class="eyebrow">YOUR NEXORA PACKAGE</span><h2>'+(project.packageType==="dynamic"?"Dynamic Website":"Static Website")+' · ₹'+Number(project.packagePriceInr||10000).toLocaleString("en-IN")+'</h2><p class="sub">'+((project.websiteScope?.scannerReasons||[]).map(esc).join(" · "))+'</p><p class="helper" style="margin-top:10px">Your package amount and payment reference are shown in this private workspace. After manual payment verification, your selected version is sent to Nexora for review before it can be published.</p></div>';
    if(state.selected.versions?.length) html+='<div class="panel" style="margin-top:14px"><h2>Version history</h2><p class="sub">Restore an earlier saved version.</p><div class="bar-list">'+state.selected.versions.map(v=>'<div class="card-row"><span class="helper">'+esc(v.label||"Saved version")+' · '+new Date(v.created_at).toLocaleString()+'</span><button class="btn-secondary" data-action="restore-version" data-id="'+esc(v.id)+'" '+(locked?"disabled":"")+'>Restore</button></div>').join("")+'</div></div>';
    html+='</section></div>';
    $("#view-content").innerHTML=html; bindActions();
    document.querySelectorAll(".section-editor input,.section-editor textarea,.section-editor select,#page-title-input,#theme-primary,#theme-accent,#theme-background,#theme-text,#business-name,#project-name").forEach(el=>el.addEventListener("input",()=>{try{$("#preview-frame").innerHTML=previewHtml(currentDocumentFromForm(),project);}catch{}}));
  }
  async function saveProject() {
    const doc=currentDocumentFromForm(), project=state.selected.project;
    const data=await studioApi("projects/"+project.id,{method:"PUT",body:JSON.stringify({name:project.name,businessName:project.businessName,industry:project.industry,requestedSlug:project.requestedSlug,siteDocument:doc})});
    toast("Draft saved. Version "+data.versionId.slice(0,8));
    const refreshed=await studioApi("projects/"+project.id); state.selected=refreshed; renderEditor();
  }
  async function publishProject() {
    const projectId=state.selected.project.id;
    const slug=state.selected.project.requestedSlug||"";
    if(!confirm("Publish the Nexora-approved website"+(slug?" at /sites/"+slug:"")+"?")) return;
    const button=$('[data-action="publish-project"]'); if(button){button.disabled=true;button.textContent="Publishing…";}
    try {
      const result=await studioApi("projects/"+projectId+"/publish",{method:"POST",body:"{}"});
      toast("Website published.");
      const refreshed=await studioApi("projects/"+projectId); state.selected=refreshed; renderEditor();
      if(result.url) window.open(result.url,"_blank","noopener");
    } catch(error) { toast(error.message); if(button){button.disabled=false;button.textContent="Publish website";} }
  }
  async function submitProject() {
    await saveProject();
    const result=await studioApi("projects/"+state.selected.project.id+"/submit",{method:"POST",body:"{}"});
    toast("Submitted to Nexora for review.");
    await openProject(state.selected.project.id);
  }
  async function uploadAsset() {
    const file=$("#asset-upload")?.files?.[0];
    if(!file){toast("Choose an image first.");return;}
    const projectId=state.selected.project.id;
    const button=$('[data-action="upload-asset"]'); button.disabled=true;button.textContent="Saving draft and uploading…";
    try {
      await saveProject();
      const form=new FormData(); form.append("file",file);
      const response=await fetch("/api/studio/projects/"+encodeURIComponent(projectId)+"/assets",{method:"POST",credentials:"same-origin",body:form});
      const result=await response.json().catch(()=>({}));
      if(!response.ok) throw new Error(result.error||"Image upload failed.");
      state.selected=await studioApi("projects/"+projectId);
      renderEditor(); toast("Image added to your Studio media library.");
    } catch(error) { toast(error.message); const current=$('[data-action="upload-asset"]'); if(current){current.disabled=false;current.textContent="Upload to media library";} }
  }
  async function generateSite() {
    const project = state.selected?.project;
    if (!project) return;
    const hasPrevious = (state.selected.templateOptions || []).length > 0;
    const feedback = ($("#rebuild-feedback")?.value || "").trim();
    const button = $('[data-action="generate-site"]');
    if (button) { button.disabled = true; button.textContent = "Rebuilding your 3 designs…"; }
    try {
      await studioApi("projects/" + project.id + "/generate", {
        method: "POST",
        body: JSON.stringify({
          businessName: project.businessName,
          industry: project.industry,
          scope: project.websiteScope || {},
          feedback: feedback || (hasPrevious ? "Create three clearly different fresh design directions. Do not repeat the previous layouts." : "")
        })
      });
      state.selected = await studioApi("projects/" + project.id);
      toast("Nexora AI prepared three website designs. Compare them and choose your favourite.");
      renderTemplateChooser();
    } catch(error) {
      toast(error.message);
      if (button) { button.disabled = false; button.textContent = hasPrevious ? "↻ Rebuild all 3 designs" : "✳ Generate 3 designs"; }
    }
  }
  async function renderReviews() {
    const data=await studioApi("reviews"); state.reviews=data.reviews||[];
    let paymentHtml = "";
    if (state.user.role === "owner") {
      const payments = await studioApi("payments");
      const pendingPayments = payments.payments || [];
      paymentHtml = '<div class="section-heading"><div><h2>Payment verification</h2><p>Verify the UPI transaction in your bank or UPI app before confirming it here.</p></div><span class="pill">'+pendingPayments.length+' pending</span></div>' + (pendingPayments.length ? '<div class="grid grid-2">'+pendingPayments.map(p=>'<article class="review-card"><span class="status pending">payment pending</span><h3>'+esc(p.business_name||p.name)+'</h3><p>'+esc(p.customer_name||p.customer_email)+' · '+esc(p.customer_email)+'</p><p><strong>₹'+Number(p.amount_inr).toLocaleString("en-IN")+'</strong> · '+esc(p.package_type)+' package</p><p>UPI UTR: <strong>'+esc(p.utr)+'</strong></p><div class="review-actions"><button class="btn btn-primary" data-action="payment-decision" data-id="'+esc(p.project_id)+'" data-decision="verified">Verify payment</button><button class="btn-danger" data-action="payment-decision" data-id="'+esc(p.project_id)+'" data-decision="rejected">Reject payment</button><button class="btn-secondary" data-action="open-project" data-id="'+esc(p.project_id)+'">Open project</button></div></article>').join("")+'</div>' : '<div class="empty">No payments are awaiting verification.</div>');
    }
    $("#view-content").innerHTML=paymentHtml+'<div class="toolbar"><p class="muted">Review each submitted version. Approval is required before a customer website can be published.</p><span class="pill">'+state.reviews.length+' pending</span></div>'+(state.reviews.length?'<div class="grid grid-2">'+state.reviews.map(r=>'<article class="review-card"><div class="card-row">'+labelStatus(r.review_status)+'<span class="helper">'+new Date(r.review_created_at).toLocaleDateString()+'</span></div><h3 style="margin-top:12px">'+esc(r.name)+'</h3><p>'+esc(r.business_name||r.industry||"Business website")+' · '+esc(r.customer_name||r.customer_email)+'</p><p><strong>'+((r.package_type==="dynamic")?"Dynamic Website":"Static Website")+' · ₹'+Number(r.package_price_inr||10000).toLocaleString("en-IN")+'</strong></p><p>Submitted for Nexora approval. This decision is tied to the exact submitted website version.</p><div class="review-actions"><button class="btn btn-primary" data-action="review-decision" data-id="'+esc(r.review_id)+'" data-decision="approved">Approve version</button><button class="btn-secondary" data-action="review-decision" data-id="'+esc(r.review_id)+'" data-decision="changes_requested">Request changes</button><button class="btn-danger" data-action="review-decision" data-id="'+esc(r.review_id)+'" data-decision="rejected">Reject</button><button class="btn-secondary" data-action="open-project" data-id="'+esc(r.project_id)+'">Open website</button></div></article>').join("")+'</div>':'<div class="empty"><strong>Review queue is clear</strong>New customer submissions will appear here.</div>');
    bindActions();
  }
  async function reviewDecision(id,decision) {
    const feedback=decision==="approved"?"":prompt(decision==="rejected"?"Explain why this submission is rejected:":"What should the customer update before resubmitting?");
    if(decision!=="approved"&&!feedback) return;
    try { await studioApi("reviews/"+id+"/decision",{method:"POST",body:JSON.stringify({decision,feedback:feedback||""})}); toast("Review decision saved."); await renderReviews(); }
    catch(error){toast(error.message);}
  }
  async function renderLeads() {
    const data=await nexoraApi("leads"+(state.leadFilter!=="all"?"?status="+encodeURIComponent(state.leadFilter):""));
    state.leads=data.leads||[];
    const statuses=["new","contacted","qualified","proposal_sent","won","lost"];
    $("#view-content").innerHTML='<div class="toolbar"><div><p class="muted">Manage enquiries captured by Nexora. Only authorized staff can view contact details.</p></div><div class="inline-actions"><input class="input" id="lead-search" placeholder="Filter visible leads…" style="width:190px"><select id="lead-filter" style="width:150px">'+["all",...statuses].map(x=>'<option value="'+x+'" '+(x===state.leadFilter?"selected":"")+'>'+x.replace(/_/g," ")+'</option>').join("")+'</select></div></div><div class="lead-list" id="lead-results">'+state.leads.map(lead=>'<article class="lead-card" data-search="'+esc([lead.name,lead.business_name,lead.phone,lead.project_type].join(" ").toLowerCase())+'"><div class="lead-meta"><div><h3>'+esc(lead.business_name||lead.name)+'</h3><p>'+esc(lead.name)+' · '+esc(lead.phone)+' · '+new Date(lead.created_at).toLocaleDateString()+'</p></div>'+labelStatus(lead.crm_status)+'</div><p><strong>'+esc(lead.project_type||"Website / app enquiry")+'</strong> — '+esc(lead.requirement||lead.goals||"No additional details")+'</p><div class="lead-actions"><div class="field"><label>PIPELINE STATUS</label><select data-lead-status="'+esc(lead.id)+'">'+statuses.map(x=>'<option value="'+x+'" '+(x===lead.crm_status?"selected":"")+'>'+x.replace(/_/g," ")+'</option>').join("")+'</select></div><div class="field"><label>FOLLOW-UP DATE (OPTIONAL)</label><input type="date" class="input" data-lead-date="'+esc(lead.id)+'" value="'+esc((lead.follow_up_at||"").slice(0,10))+'"></div><div class="field field-full"><label>INTERNAL NOTES</label><textarea data-lead-notes="'+esc(lead.id)+'" rows="2">'+esc(lead.crm_notes||"")+'</textarea></div></div><div class="card-row" style="margin-top:10px"><span class="helper">'+(lead.notification_status==="sent"?"WhatsApp notification sent":lead.notification_status==="not_configured"?"WhatsApp notification needs setup":"Notification: "+esc(lead.notification_status||"unknown"))+'</span><button class="btn-secondary" data-action="save-lead" data-id="'+esc(lead.id)+'">Save lead</button></div></article>').join("")+'</div>'+(state.leads.length?"":'<div class="empty"><strong>No leads found</strong>New website enquiries will appear here when captured.</div>');
    bindActions();
    $("#lead-search")?.addEventListener("input",event=>{const q=event.target.value.toLowerCase();document.querySelectorAll("#lead-results .lead-card").forEach(card=>card.hidden=!card.dataset.search.includes(q));});
    $("#lead-filter")?.addEventListener("change",event=>{state.leadFilter=event.target.value;renderLeads();});
  }
  async function saveLead(id) {
    const status=$('[data-lead-status="'+id+'"]').value, notes=$('[data-lead-notes="'+id+'"]').value, followUpAt=$('[data-lead-date="'+id+'"]').value;
    try { await nexoraApi("leads/"+id,{method:"PATCH",body:JSON.stringify({status,notes,followUpAt})}); toast("Lead updated."); }
    catch(error){toast(error.message);}
  }
  async function renderCopilot() {
    $("#view-content").innerHTML='<div class="grid grid-2"><section class="panel"><h2>Nexora AI Sales Copilot</h2><p class="sub">Prepare thoughtful follow-ups, qualify an enquiry and write clear replies. It never sends a message automatically.</p><div class="field" style="margin-top:17px"><label>WHAT DO YOU NEED HELP WITH?</label><textarea id="copilot-query" rows="7" placeholder="Example: Draft a helpful follow-up for a salon owner who needs a website with service listings and appointment enquiries. Keep it warm and avoid quoting prices."></textarea></div><button class="btn btn-primary" style="margin-top:12px" data-action="run-copilot">Generate guidance</button></section><section class="panel"><h2>Sales guidance</h2><p class="sub">Your generated follow-up plan will appear here.</p><div class="empty" id="copilot-answer">No guidance generated yet.</div></section></div>';
    bindActions();
  }
  async function runCopilot() {
    const query=$("#copilot-query").value.trim(); if(!query){toast("Describe what you need help with.");return;}
    const button=$('[data-action="run-copilot"]'); button.disabled=true; button.textContent="Thinking…";
    try { const result=await nexoraApi("copilot",{method:"POST",body:JSON.stringify({query})}); $("#copilot-answer").className="panel"; $("#copilot-answer").textContent=result.answer; }
    catch(error){toast(error.message);}
    button.disabled=false;button.textContent="Generate guidance";
  }
  async function renderWhatsApp() {
    const data=await nexoraApi("whatsapp");
    $("#view-content").innerHTML='<div class="grid grid-2"><section class="panel"><div class="card-row"><h2>WhatsApp Business connection</h2>'+labelStatus(data.status)+'</div><p class="sub">Nexora 2.0 reads the status of your existing WhatsApp lead-notification integration. This panel does not change or bypass your approved template.</p><div class="bar-list">'+[['Access token',data.tokenConfigured],['Phone number ID',data.senderConfigured],['Recipient number',data.recipientConfigured]].map(([title,ok])=>'<div class="card-row"><span>'+title+'</span><span class="status '+(ok?"connected":"changes_requested")+'">'+(ok?"configured":"setup required")+'</span></div>').join("")+'</div><div class="divider"></div><p class="helper">Template: '+esc(data.template)+' · Graph API '+esc(data.version)+'</p></section><section class="panel"><h2>Automation readiness</h2><p class="sub">Existing lead alert is shown separately from planned follow-up and project-update automations.</p><div class="bar-list">'+data.workflows.map(w=>'<div><div class="card-row"><strong style="font-size:12px">'+esc(w.name)+'</strong>'+labelStatus(w.status)+'</div><p class="helper">'+esc(w.description)+'</p></div>').join("")+'</div><div class="notice" style="margin-top:18px">The Preview WhatsApp access token is not configured. No test or customer message has been sent from this workspace.</div></section></div>';
  }
  async function renderAnalytics() {
    const data=await nexoraApi("overview"), leads=data.leads||{}, studio=data.studio||{};
    const statuses=["new","contacted","qualified","proposal_sent","won","lost"];
    const max=Math.max(1,...statuses.map(s=>Number(leads[s]||0)));
    $("#view-content").innerHTML='<div class="grid grid-4">'+metric("TOTAL ENQUIRIES",leads.total,"Captured leads")+metric("QUALIFIED",leads.qualified,"Qualified opportunities")+metric("WON",leads.won,"Converted enquiries")+metric("PUBLISHED SITES",studio.published,"Approved websites")+'</div><div class="grid grid-2" style="margin-top:16px"><section class="panel"><h2>Lead pipeline</h2><p class="sub">Current distribution by CRM stage.</p><div class="bar-list">'+statuses.map(s=>'<div class="bar-row"><span>'+s.replace(/_/g," ")+'</span><div class="bar-track"><div class="bar-fill" style="width:'+Math.round((Number(leads[s]||0)/max)*100)+'%"></div></div><strong>'+Number(leads[s]||0)+'</strong></div>').join("")+'</div></section><section class="panel"><h2>Website delivery</h2><p class="sub">Project state across Nexora Studio.</p><div class="grid grid-2" style="margin-top:17px">'+metric("PROJECTS",studio.projects,"All customer projects")+metric("IN REVIEW",studio.awaiting_review,"Awaiting Nexora")+metric("PUBLISHED",studio.published,"Live on Pages")+metric("CONVERSION",leads.total?Math.round((Number(leads.won||0)/Number(leads.total))*100)+"%":"0%","Won / total leads")+'</div></section></div>';
  }
  async function renderTeam() {
    const data=await studioApi("users"); state.users=data.users||[];
    $("#view-content").innerHTML='<div class="panel"><h2>Team and access</h2><p class="sub">Manage workspace roles after a user signs in with Cloudflare Access. Customers cannot elevate their own access.</p><div class="divider"></div>'+state.users.map(u=>'<div class="team-row"><span class="team-email"><strong>'+esc(u.display_name||u.email)+'</strong><br><span class="helper">'+esc(u.email)+'</span></span><span><select data-role="'+esc(u.id)+'">'+["customer","staff","reviewer","owner"].map(r=>'<option value="'+r+'" '+(u.role===r?"selected":"")+'>'+r+'</option>').join("")+'</select></span><span><select data-status="'+esc(u.id)+'"><option value="active" '+(u.status==="active"?"selected":"")+'>active</option><option value="suspended" '+(u.status==="suspended"?"selected":"")+'>suspended</option></select></span><button class="btn-secondary" data-action="save-user" data-id="'+esc(u.id)+'">Save</button></div>').join("")+'</div><p class="helper" style="margin-top:12px">Owner, reviewer and staff roles are assigned from server-controlled email allowlists or by an existing owner.</p>';
    bindActions();
  }
  function setView(view) {
    const staffViews = ["home","projects","editor","reviews","leads","copilot","whatsapp","analytics","team"];
    const customerViews = ["newProject","projects","editor"];
    const staff = ["staff","reviewer","owner"].includes(state.user?.role);
    const allowed = staff ? staffViews : customerViews;
    if (!allowed.includes(view)) return;
    state.view = view;
    renderShell();
  }

  function updateCustomerIntro() {
    if (["staff","reviewer","owner"].includes(state.user?.role)) return;
    const copy = {
      newProject: ["Let’s build your website.", "Chat with Nexora AI in your preferred language, or describe your business in the form. We’ll prepare three private design options for you."],
      projects: ["Your websites.", "See only the websites created by this signed-in account. Open a project to check its design, payment and Nexora review status."],
      editor: ["Your website workspace.", "Your selected design and project progress are private to this account."]
    };
    const selected = copy[state.view] || copy.newProject;
    const title = $("#customer-page-title");
    const description = $("#customer-page-copy");
    if (title) title.textContent = selected[0];
    if (description) description.textContent = selected[1];
  }

  async function renderView() {
    const titles={home:["Overview","Your Nexora workspace at a glance."],projects:["Websites","Build and manage customer websites."],editor:["Website builder","Edit content, pages and design, then preview your site."],reviews:["Review queue","Nexora approval is required before publishing."],leads:["Lead command","Track and manage incoming business enquiries."],copilot:["AI sales copilot","Turn lead context into clear next steps."],whatsapp:["WhatsApp workflows","Monitor the existing notification connection and next automations."],analytics:["Analytics","Understand leads, delivery and conversion."],team:["Team and access","Manage Nexora Studio account roles."],newProject:["Start your website","Tell Nexora AI about your business and what you want to build."]};
    const title = $("#page-title");
    const subtitle = $("#page-subtitle");
    if (title) title.textContent = titles[state.view]?.[0] || "Nexora 2.0";
    if (subtitle) subtitle.textContent = titles[state.view]?.[1] || "";
    updateCustomerIntro();
    const content = $("#view-content");
    if (!content) return;
    content.innerHTML='<div class="empty">Loading your private workspace…</div>';
    try {
      if(state.view==="home") await renderHome();
      else if(state.view==="projects") await renderProjects();
      else if(state.view==="newProject") renderNewProject();
      else if(state.view==="editor") renderEditor();
      else if(state.view==="reviews") await renderReviews();
      else if(state.view==="leads") await renderLeads();
      else if(state.view==="copilot") await renderCopilot();
      else if(state.view==="whatsapp") await renderWhatsApp();
      else if(state.view==="analytics") await renderAnalytics();
      else if(state.view==="team") await renderTeam();
      bindActions();
    } catch(error) {
      const current = $("#view-content");
      if (current) current.innerHTML='<div class="notice">'+esc(error.message)+'</div>';
    }
  }
  function bindActions() {
    document.querySelectorAll("[data-view]").forEach(el=>el.onclick=()=>setView(el.dataset.view));
    document.querySelectorAll("[data-action]").forEach(el=>el.onclick=async()=>{
      const action=el.dataset.action,id=el.dataset.id;
      if(action==="menu") $("#sidebar").classList.toggle("open");
      if(action==="start-mode") setCustomerStartMode(el.dataset.mode);
      if(action==="new-project") createProject();
      if(action==="choose-template") chooseTemplate(id);
      if(action==="change-template") changeTemplate();
      if(action==="back-projects") setView("projects");
      if(action==="open-project") openProject(id);
      if(action==="save-project") { try{await saveProject();}catch(error){toast(error.message);} }
      if(action==="submit-project") { if(confirm("Submit this website version to Nexora for review? You will not be able to edit it while it is under review.")){try{await submitProject();}catch(error){toast(error.message);}} }
      if(action==="publish-project") publishProject();
      if(action==="generate-site") generateSite();
      if(action==="upload-asset") uploadAsset();
      if(action==="add-section") { const doc=currentDocumentFromForm();doc.pages[state.activePage].sections.push({id:"section-"+crypto.randomUUID().slice(0,8),type:"text",eyebrow:"",heading:"New section",body:"Write useful information for your visitors.",ctaLabel:"",ctaHref:"",items:[]});renderEditor(); }
      if(action==="remove-section") { const doc=currentDocumentFromForm();doc.pages[state.activePage].sections.splice(Number(el.dataset.index),1);renderEditor(); }
      if(action==="add-page") { const doc=currentDocumentFromForm();const id="page-"+crypto.randomUUID().slice(0,8);doc.pages.push({id,title:"New page",path:"/"+id,sections:[{id:"hero",type:"hero",eyebrow:"",heading:"New page",body:"Add your page content.",ctaLabel:"",ctaHref:"",items:[]}]});state.activePage=doc.pages.length-1;renderEditor(); }
      if(action==="select-page") { currentDocumentFromForm();state.activePage=Number(el.dataset.index);renderEditor(); }
      if(action==="restore-version") { if(confirm("Restore this version? The current editor will be replaced by a new saved version.")){try{await studioApi("projects/"+state.selected.project.id+"/restore",{method:"POST",body:JSON.stringify({versionId:id})});state.selected=await studioApi("projects/"+state.selected.project.id);renderEditor();toast("Previous version restored.");}catch(error){toast(error.message);}} }
      if(action==="review-decision") reviewDecision(id,el.dataset.decision);
      if(action==="refresh-payment") { try { const id=state.selected.project.id; const data=await studioApi("projects/"+id); const paymentData=await studioApi("projects/"+id+"/payment"); data.payment=paymentData.payment; data.project.paymentStatus=paymentData.paymentStatus; state.selected=data; renderEditor(); toast(paymentData.paymentStatus==="verified"?"Payment verified. Your project is now in Nexora review.":"Payment status refreshed."); } catch(error) { toast(error.message); } }
      if(action==="payment-decision") { const decision=el.dataset.decision; const note=decision==="rejected"?(prompt("Reason for rejecting this payment reference:")||""):""; if(decision!=="rejected"||note) { try { await studioApi("projects/"+id+"/payment/decision",{method:"POST",body:JSON.stringify({decision,note})}); toast("Payment decision saved."); await renderReviews(); } catch(error) { toast(error.message); } } }
      if(action==="save-lead") saveLead(id);
      if(action==="run-copilot") runCopilot();
      if(action==="save-user") { try{await studioApi("users/"+id,{method:"PATCH",body:JSON.stringify({role:$('[data-role="'+id+'"]').value,status:$('[data-status="'+id+'"]').value})});toast("User access updated.");}catch(error){toast(error.message);} }
    });
  }
  async function start() {
    try {
      const data=await studioApi("me");
      state.user=data.user;state.stats=data.stats||{};
      if (state.user.role === "customer") state.view = "newProject";
      renderShell();
    } catch(error) {
      showGate(error.message+" If Cloudflare Access has not been enabled for the Preview workspace, enable it first, then sign in with your email one-time PIN.");
    }
  }
  start();
})();