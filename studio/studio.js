(() => {
  const state = { user: null, stats: {}, view: "home", projects: [], selected: null, activePage: 0, reviews: [], leads: [], leadFilter: "all", leadQuery: "", users: [] };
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
  function renderShell() {
    const user=state.user, staff=["staff","reviewer","owner"].includes(user.role);
    $("#gate").hidden=true; $("#workspace").hidden=false;
    $("#workspace").innerHTML = '<div class="shell"><aside class="sidebar" id="sidebar"><a href="/" class="brand"><span class="brand-symbol">N<span>.</span></span><span><strong>NEXORA</strong><small>STUDIO / 2.0</small></span></a><div class="side-label">WORKSPACE</div><nav class="nav-list">'+navItem("home","⌂","Overview")+navItem("projects","▦",staff?"All websites":"My websites")+(staff?'<div class="side-label">GROWTH</div>'+navItem("leads","◈","Lead command")+navItem("copilot","✳","AI sales copilot")+navItem("whatsapp","⌁","WhatsApp workflows")+navItem("analytics","▥","Analytics"):'')+(["reviewer","owner"].includes(user.role)?'<div class="side-label">OPERATIONS</div>'+navItem("reviews","✓","Review queue"):'')+(user.role==="owner"?navItem("team","♙","Team & access"):'')+'</nav><div class="sidebar-bottom"><div class="user-mini"><span class="avatar">'+esc((user.display_name||user.email).slice(0,1).toUpperCase())+'</span><span><strong>'+esc(user.display_name||user.email)+'</strong><small>'+esc(user.role)+'</small></span></div><a class="logout" href="/cdn-cgi/access/logout">Sign out ↗</a></div></aside><main class="main"><div class="topbar"><div><div class="inline-actions"><button class="btn-secondary mobile-menu" data-action="menu">☰</button><div><h1 id="page-title">Overview</h1><p id="page-subtitle">Your Nexora workspace at a glance.</p></div></div></div><div class="top-actions"><span class="pill"><i class="dot"></i> Secure workspace</span><a class="btn-secondary" href="/" target="_blank" rel="noopener">View Nexora ↗</a></div></div><section id="view-content"></section></main></div>';
    renderView();
  }
  function setView(view) { state.view=view; renderShell(); }
  async function loadProjects() { const data=await studioApi("projects"); state.projects=data.projects||[]; }
  function metric(title,value,description) { return '<article class="metric"><small>'+title+'</small><strong>'+Number(value||0).toLocaleString()+'</strong><span>'+description+'</span></article>'; }
  function projectCard(project) {
    return '<article class="project-card" data-action="open-project" data-id="'+esc(project.id)+'"><div class="card-row">'+labelStatus(project.status)+'<span class="helper">'+new Date(project.updated_at).toLocaleDateString()+'</span></div><h3 style="margin-top:13px">'+esc(project.name)+'</h3><p>'+esc(project.business_name||project.industry||"Website project")+'</p><div class="card-row"><span class="helper">'+esc(project.requested_slug?"/sites/"+project.requested_slug:"Draft website")+'</span><span class="helper">Open project ↗</span></div></article>';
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
    $("#view-content").innerHTML='<div class="toolbar"><p class="muted">Drafts, submissions, approved projects and published websites.</p><button class="btn btn-primary" data-action="new-project">＋ Create website</button></div>'+(state.projects.length?'<div class="project-grid">'+state.projects.map(projectCard).join("")+'</div>':'<div class="empty"><strong>No websites yet</strong>Create a project to start building.</div>');
    bindActions();
  }
  async function createProject() {
    const business=prompt("What is the business or brand name?");
    if(!business||!business.trim()) return;
    const industry=prompt("What type of business is it? (for example, salon, restaurant, retail, professional service)")||"";
    const selected=prompt("Choose a website starter:\n1 — Service business\n2 — Restaurant / cafe\n3 — Salon / beauty\n4 — Retail / shop\n5 — Professional services","1")||"1";
    const template=({"1":"service","2":"restaurant","3":"salon","4":"retail","5":"professional"})[selected.trim()]||"service";
    try {
      const created=await studioApi("projects",{method:"POST",body:JSON.stringify({name:business.trim()+" website",businessName:business.trim(),industry,template})});
      await openProject(created.id);
      toast("Your website project is ready from the "+template+" starter.");
    } catch(error) { toast(error.message); }
  }
  async function openProject(id) {
    try {
      const data=await studioApi("projects/"+encodeURIComponent(id));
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
  function renderEditor() {
    const project=state.selected.project, doc=project.siteDocument;
    if(!doc.pages?.length) doc.pages=[{id:"home",title:"Home",path:"/",sections:[]}];
    state.activePage=Math.min(state.activePage,doc.pages.length-1);
    const page=doc.pages[state.activePage];
    const latestReview=state.selected.reviews?.[0];
    const locked=["submitted","in_review","approved","published"].includes(project.status);
    let html='<div class="toolbar"><div>'+labelStatus(project.status)+' <span class="helper">Last updated '+new Date(project.updatedAt||Date.now()).toLocaleString()+'</span></div><div class="inline-actions"><button class="btn-secondary" data-action="back-projects">← Websites</button>'+(!locked?'<button class="btn" data-action="save-project">Save draft</button><button class="btn btn-primary" data-action="submit-project">Submit for review</button>':(project.status==="approved"&&state.user.role==="owner"?'<button class="btn btn-primary" data-action="publish-project">Publish website</button>':""))+'</div></div>';
    if(latestReview?.feedback) html+='<div class="notice">Nexora review feedback: '+esc(latestReview.feedback)+'</div>';
    if(project.status==="approved") html+='<div class="notice good">This version has been approved. Nexora will publish it after final release checks.</div>';
    if(project.status==="published") html+='<div class="notice good">Your website is published: <a target="_blank" rel="noopener" href="/sites/'+esc(project.requestedSlug)+'">/sites/'+esc(project.requestedSlug)+' ↗</a></div>';
    html+='<div class="editor-layout"><section class="panel editor-panel"><h2>Website details</h2><p class="sub">Tell Nexora what this website is for.</p><div class="form-grid" style="margin-top:14px"><div class="field"><label>PROJECT NAME</label><input id="project-name" class="input" value="'+esc(project.name)+'" '+(locked?"disabled":"")+'></div><div class="field"><label>BUSINESS NAME</label><input id="business-name" class="input" value="'+esc(project.businessName)+'" '+(locked?"disabled":"")+'></div><div class="field"><label>INDUSTRY</label><input id="industry" class="input" value="'+esc(project.industry)+'" '+(locked?"disabled":"")+'></div><div class="field"><label>WEBSITE ADDRESS (SLUG)</label><input id="requested-slug" class="input" value="'+esc(project.requestedSlug)+'" placeholder="your-business" '+(locked?"disabled":"")+'></div><div class="field field-full"><label>SEARCH DESCRIPTION</label><input id="meta-description" class="input" value="'+esc(doc.meta.description||"")+'" '+(locked?"disabled":"")+'></div></div>';
    html+='<div class="divider"></div><div class="card-row"><div><h2>Pages and sections</h2><p class="sub">Build each page with sections you can edit.</p></div>'+(!locked?'<button class="btn-secondary" data-action="add-page">＋ Add page</button>':"")+'</div><div class="page-tabs">'+doc.pages.map((p,i)=>'<button class="page-tab '+(i===state.activePage?"active":"")+'" data-action="select-page" data-index="'+i+'">'+esc(p.title||"Page "+(i+1))+'</button>').join("")+'</div><div class="field"><label>PAGE NAME</label><input id="page-title-input" class="input" value="'+esc(page.title)+'" '+(locked?"disabled":"")+'></div>'+page.sections.map((section,index)=>sectionEditor(section,index)).join("")+(!locked?'<button class="btn-secondary" style="margin-top:12px" data-action="add-section">＋ Add section</button>':"");
    html+='<div class="divider"></div><h2>Brand colours</h2><div class="form-grid" style="margin-top:12px">'+[["primary","Primary"],["accent","Accent"],["background","Background"],["text","Text"]].map(([key,title])=>'<div class="field"><label>'+title.toUpperCase()+'</label><input id="theme-'+key+'" class="input" type="color" value="'+esc(doc.theme[key])+'" '+(locked?"disabled":"")+'></div>').join("")+'</div>';
    html+='<div class="divider"></div><div class="card-row"><div><h2>Media library</h2><p class="sub">Upload a photo and attach it to any page section.</p></div><span class="pill">'+(state.selected.assets||[]).length+' files</span></div><div class="grid grid-3" style="margin-top:12px">'+(state.selected.assets||[]).map(asset=>'<div><img src="/api/studio/assets/'+esc(asset.id)+'" alt="'+esc(asset.file_name)+'" style="width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:9px;border:1px solid var(--line)"><p class="helper">'+esc(asset.file_name)+'</p></div>').join("")+'</div>'+(!locked?'<div class="field" style="margin-top:12px"><label>UPLOAD IMAGE (JPG, PNG OR WEBP · MAX 5 MB)</label><input id="asset-upload" class="input" type="file" accept="image/jpeg,image/png,image/webp"></div><button class="btn-secondary" style="margin-top:9px" data-action="upload-asset">Upload to media library</button>':'')+'<p class="helper" style="margin-top:9px">Media uploads require the dedicated Studio Preview R2 bucket. Customer projects do not share files with the public lead system.</p></section>';
    html+='<section><div class="preview-shell"><div class="preview-bar"><span>LIVE WEBSITE PREVIEW</span><span>Desktop / responsive layout</span></div><div class="preview-frame" id="preview-frame">'+previewHtml(doc,project)+'</div></div><div class="panel" style="margin-top:14px"><h2>AI website starter</h2><p class="sub">Generate or replace the first-draft website content. You can edit every section afterwards.</p><div class="field" style="margin-top:12px"><label>DESCRIBE YOUR BUSINESS AND WEBSITE GOAL</label><textarea id="ai-brief" rows="4" placeholder="Example: A Hyderabad salon offering hair, skin and bridal services. Customers should explore services and book an appointment."></textarea></div><button class="btn btn-primary" style="margin-top:10px;width:100%" data-action="generate-site" '+(locked?"disabled":"")+'>✳ Generate with Nexora AI</button><p class="helper">AI-generated content is a draft. Review claims, prices, details and copy before submitting.</p></div>';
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
    const description=$("#ai-brief").value.trim(); if(!description){toast("Describe the business first.");return;}
    const button=$('[data-action="generate-site"]'); button.disabled=true; button.textContent="Generating your first draft…";
    try {
      const project=state.selected.project;
      await studioApi("projects/"+project.id+"/generate",{method:"POST",body:JSON.stringify({businessName:project.businessName,industry:project.industry,description,audience:"Local customers and people searching online"})});
      state.selected=await studioApi("projects/"+project.id); toast("AI first draft generated. Review and edit the content."); renderEditor();
    } catch(error){toast(error.message);button.disabled=false;button.textContent="✳ Generate with Nexora AI";}
  }
  async function renderReviews() {
    const data=await studioApi("reviews"); state.reviews=data.reviews||[];
    $("#view-content").innerHTML='<div class="toolbar"><p class="muted">Review each submitted version. Approval is required before a customer website can be published.</p><span class="pill">'+state.reviews.length+' pending</span></div>'+(state.reviews.length?'<div class="grid grid-2">'+state.reviews.map(r=>'<article class="review-card"><div class="card-row">'+labelStatus(r.review_status)+'<span class="helper">'+new Date(r.review_created_at).toLocaleDateString()+'</span></div><h3 style="margin-top:12px">'+esc(r.name)+'</h3><p>'+esc(r.business_name||r.industry||"Business website")+' · '+esc(r.customer_name||r.customer_email)+'</p><p>Submitted for Nexora approval. This decision is tied to the exact submitted website version.</p><div class="review-actions"><button class="btn btn-primary" data-action="review-decision" data-id="'+esc(r.review_id)+'" data-decision="approved">Approve version</button><button class="btn-secondary" data-action="review-decision" data-id="'+esc(r.review_id)+'" data-decision="changes_requested">Request changes</button><button class="btn-danger" data-action="review-decision" data-id="'+esc(r.review_id)+'" data-decision="rejected">Reject</button><button class="btn-secondary" data-action="open-project" data-id="'+esc(r.project_id)+'">Open website</button></div></article>').join("")+'</div>':'<div class="empty"><strong>Review queue is clear</strong>New customer submissions will appear here.</div>');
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
  async function renderView() {
    const titles={home:["Overview","Your Nexora workspace at a glance."],projects:["Websites","Build and manage customer websites."],editor:["Website builder","Edit content, pages and design, then preview your site."],reviews:["Review queue","Nexora approval is required before publishing."],leads:["Lead command","Track and manage incoming business enquiries."],copilot:["AI sales copilot","Turn lead context into clear next steps."],whatsapp:["WhatsApp workflows","Monitor the existing notification connection and next automations."],analytics:["Analytics","Understand leads, delivery and conversion."],team:["Team and access","Manage Nexora Studio account roles."]};
    $("#page-title").textContent=titles[state.view]?.[0]||"Nexora 2.0";$("#page-subtitle").textContent=titles[state.view]?.[1]||"";
    $("#view-content").innerHTML='<div class="empty">Loading workspace…</div>';
    try {
      if(state.view==="home") await renderHome();
      else if(state.view==="projects") await renderProjects();
      else if(state.view==="editor") renderEditor();
      else if(state.view==="reviews") await renderReviews();
      else if(state.view==="leads") await renderLeads();
      else if(state.view==="copilot") await renderCopilot();
      else if(state.view==="whatsapp") await renderWhatsApp();
      else if(state.view==="analytics") await renderAnalytics();
      else if(state.view==="team") await renderTeam();
      bindActions();
    } catch(error) { $("#view-content").innerHTML='<div class="notice">'+esc(error.message)+'</div>'; }
  }
  function bindActions() {
    document.querySelectorAll("[data-view]").forEach(el=>el.onclick=()=>setView(el.dataset.view));
    document.querySelectorAll("[data-action]").forEach(el=>el.onclick=async()=>{
      const action=el.dataset.action,id=el.dataset.id;
      if(action==="menu") $("#sidebar").classList.toggle("open");
      if(action==="new-project") createProject();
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
      if(action==="save-lead") saveLead(id);
      if(action==="run-copilot") runCopilot();
      if(action==="save-user") { try{await studioApi("users/"+id,{method:"PATCH",body:JSON.stringify({role:$('[data-role="'+id+'"]').value,status:$('[data-status="'+id+'"]').value})});toast("User access updated.");}catch(error){toast(error.message);} }
    });
  }
  async function start() {
    try {
      const data=await studioApi("me");
      state.user=data.user;state.stats=data.stats||{};
      renderShell();
    } catch(error) {
      showGate(error.message+" If Cloudflare Access has not been enabled for the Preview workspace, enable it first, then sign in with your email one-time PIN.");
    }
  }
  start();
})();