/* Nexora guided project assistant. Lead notifications are sent server-side; Meta credentials never enter the browser. */
(() => {
  const host = document.getElementById('nx-assistant');
  if (!host) return;
  host.classList.add('nx-assistant');
  const targetNumber = '917330804540';
  const steps = [
    {key:'name',type:'text',title:'First, what should we call you?',hint:'We’ll use this to personalise your enquiry.',placeholder:'Your full name',required:true},
    {key:'business',type:'text',title:'What is your business or brand name?',hint:'If this is a new idea, you can enter “Not started yet”.',placeholder:'Business or brand name',required:true},
    {key:'businessType',type:'choice',title:'What best describes your business?',hint:'Choose the closest match.',options:['Retail / shop','Restaurant / food','Healthcare / clinic','Education / coaching','Professional services','Startup / personal brand','Other']},
    {key:'service',type:'choice',title:'What would you like Nexora to help with?',hint:'Choose the service you are most interested in.',options:['Business website development','Custom web application','Booking or management system','Cloud & DevOps solutions','Digital marketing & lead generation','Website redesign or maintenance','Not sure — help me decide']},
    {key:'budget',type:'choice',title:'What budget range are you considering?',hint:'This helps us suggest a realistic starting scope.',options:['Below ₹10,000','₹10,000 – ₹25,000','₹25,000 – ₹50,000','₹50,000 – ₹1,00,000','Above ₹1,00,000','Need guidance first']},
    {key:'timeline',type:'choice',title:'When would you like to get started?',hint:'A rough timeline is absolutely fine.',options:['Immediately','Within 1–2 weeks','Within a month','Within 1–3 months','Just exploring']},
    {key:'phone',type:'tel',title:'What is the best phone number to reach you?',hint:'Include your country code if you are outside India.',placeholder:'+91 98765 43210',required:true},
    {key:'details',type:'textarea',title:'Any important features or requirements?',hint:'Tell us what you want the website or solution to do. You can also leave this blank.',placeholder:'Example: service pages, appointment booking, admin dashboard, WhatsApp enquiries…',required:false}
  ];
  const state = {};
  let current = 0;
  let selected = '';
  const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  host.innerHTML = `
    <button class="nx-assistant-launcher" type="button" aria-label="Open Nexora AI assistant" title="Chat with Nexora AI" aria-expanded="false" aria-controls="nx-assistant-panel"><span class="nx-assistant-mark" aria-hidden="true"><svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M16 3.5 18.8 11l7.7 2.8-7.7 2.8L16 24l-2.8-7.4L5.5 13.8l7.7-2.8L16 3.5Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="m25 20 1.3 3.4 3.2 1.1-3.2 1.2L25 29l-1.2-3.3-3.3-1.2 3.3-1.1L25 20Z" fill="#61D9FF"/><circle cx="7" cy="25" r="2" fill="#61D9FF"/></svg></span><span class="nx-assistant-notification" aria-hidden="true"></span><span class="nx-assistant-launch-copy"><strong>Nexora AI</strong><small>Ask us anything</small></span></button>
    <section class="nx-assistant-panel" id="nx-assistant-panel" role="dialog" aria-modal="false" aria-label="Nexora project assistant">
      <header class="nx-assistant-header"><span class="nx-assistant-mark" aria-hidden="true">N.</span><span class="nx-assistant-heading"><strong>Nexora Technologies</strong><small><i class="nx-assistant-online"></i>Here to help with your project</small></span><button class="nx-assistant-close" type="button" aria-label="Close assistant">×</button></header>
      <div class="nx-assistant-progress" aria-hidden="true"><span></span></div><div class="nx-assistant-body" aria-live="polite"></div>
      <div class="nx-assistant-foot">Your answers are sent to Nexora when you submit this enquiry. <a href="/privacy-policy.html" target="_blank" rel="noopener">Privacy policy</a>.</div>
    </section>`;
  const launcher = host.querySelector('.nx-assistant-launcher');
  const body = host.querySelector('.nx-assistant-body');
  const progress = host.querySelector('.nx-assistant-progress span');
  const close = host.querySelector('.nx-assistant-close');
  const open = () => { host.classList.add('is-open'); launcher.setAttribute('aria-expanded','true'); render(); };
  const shut = () => { host.classList.remove('is-open'); launcher.setAttribute('aria-expanded','false'); launcher.focus(); };
  launcher.addEventListener('click', () => host.classList.contains('is-open') ? shut() : open());
  close.addEventListener('click', shut);
  document.addEventListener('keydown', event => { if (event.key === 'Escape' && host.classList.contains('is-open')) shut(); });

  function render() {
    selected = state[steps[current].key] || '';
    const step = steps[current];
    progress.style.width = (current / (steps.length + 1) * 100) + '%';
    const control = step.type === 'choice'
      ? '<div class="nx-assistant-options">' + step.options.map(option => `<button class="nx-assistant-option" type="button" data-option="${escapeHTML(option)}" aria-pressed="${selected === option}"><span>${escapeHTML(option)}</span><span aria-hidden="true">›</span></button>`).join('') + '</div>'
      : step.type === 'textarea'
        ? `<div class="nx-assistant-field"><label for="nx-answer">Your requirements <span>(optional)</span></label><textarea id="nx-answer" placeholder="${escapeHTML(step.placeholder)}">${escapeHTML(selected)}</textarea></div>`
        : `<div class="nx-assistant-field"><label for="nx-answer">${step.key === 'phone' ? 'Phone number' : step.key === 'name' ? 'Your name' : 'Business name'}</label><input id="nx-answer" type="${step.type === 'tel' ? 'tel' : 'text'}" autocomplete="${step.key === 'phone' ? 'tel' : step.key === 'name' ? 'name' : 'organization'}" placeholder="${escapeHTML(step.placeholder)}" value="${escapeHTML(selected)}" ${step.required ? 'required' : ''}></div>`;
    body.innerHTML = `<p class="nx-assistant-kicker">PROJECT DISCOVERY · STEP ${current + 1} OF ${steps.length}</p><h3 class="nx-assistant-question">${escapeHTML(step.title)}</h3><p class="nx-assistant-hint">${escapeHTML(step.hint)}</p>${control}<p class="nx-assistant-error" role="alert"></p><div class="nx-assistant-actions"><button class="nx-assistant-back" type="button" ${current === 0 ? 'hidden' : ''}>← Back</button><button class="nx-assistant-next" type="button">${current === steps.length - 1 ? 'Review enquiry' : 'Continue'} <span aria-hidden="true">→</span></button></div>`;
    body.querySelectorAll('[data-option]').forEach(button => button.addEventListener('click', () => {
      state[step.key] = button.dataset.option;
      body.querySelectorAll('[data-option]').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    }));
    body.querySelector('.nx-assistant-back').addEventListener('click', () => { if (current > 0) { current--; render(); } });
    body.querySelector('.nx-assistant-next').addEventListener('click', () => {
      const error = body.querySelector('.nx-assistant-error');
      if (step.type === 'choice') {
        if (!state[step.key]) { error.textContent = 'Please choose an option to continue.'; return; }
      } else {
        const field = body.querySelector('#nx-answer');
        const value = field.value.trim();
        if (step.required && !value) { error.textContent = 'Please complete this field before continuing.'; field.focus(); return; }
        if (step.key === 'phone' && value.replace(/\D/g,'').length < 10) { error.textContent = 'Please enter a valid phone number.'; field.focus(); return; }
        state[step.key] = value;
      }
      if (current < steps.length - 1) { current++; render(); } else renderSummary();
    });
    const input = body.querySelector('#nx-answer');
    if (input) input.addEventListener('keydown', event => { if (event.key === 'Enter' && step.type !== 'textarea') { event.preventDefault(); body.querySelector('.nx-assistant-next').click(); } });
    input?.focus({preventScroll:true});
  }

  function renderSummary() {
    progress.style.width = '100%';
    const labels = [['name','Name'],['business','Business'],['businessType','Business type'],['service','Service'],['budget','Budget'],['timeline','Timeframe'],['phone','Phone'],['details','Requirements']];
    const rows = labels.filter(([key]) => state[key]).map(([key,label]) => `<div class="nx-assistant-summary-row"><span>${label}</span><strong>${escapeHTML(state[key])}</strong></div>`).join('');
    body.innerHTML = `<p class="nx-assistant-kicker">FINAL STEP · REVIEW</p><h3 class="nx-assistant-question">Your project enquiry is ready.</h3><p class="nx-assistant-hint">Check the details below. Submit to notify Nexora automatically, or edit your answers.</p><div class="nx-assistant-summary">${rows}</div><div class="nx-assistant-actions"><button class="nx-assistant-back" type="button">← Edit answers</button><button class="nx-assistant-send" type="button">Submit enquiry ↗</button></div><p class="nx-assistant-error" role="alert"></p>`;
    body.querySelector('.nx-assistant-back').addEventListener('click', () => { current = steps.length - 1; render(); });
    body.querySelector('.nx-assistant-send').addEventListener('click', async event => {
      const button = event.currentTarget;
      const error = body.querySelector('.nx-assistant-error');
      button.disabled = true;
      button.textContent = 'Sending securely…';
      const lead = {
        name: state.name,
        phone: state.phone,
        business: state.business,
        projectType: state.service + ' (' + state.businessType + '; budget: ' + state.budget + ')',
        requirements: state.details || 'Not provided',
        timeframe: state.timeline
      };
      try {
        const response = await fetch('/api/whatsapp-lead', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(lead)
        });
        const result = await response.json().catch(() => ({}));
        if (!response.ok || !result.ok) throw new Error(result.error || 'The enquiry could not be sent. Please try again.');
        body.innerHTML = `<div class="nx-assistant-success"><span class="nx-assistant-success-icon">✓</span><h3>Enquiry received</h3><p>Your enquiry has been sent to Nexora on WhatsApp. Reference: <strong>${escapeHTML(result.leadReference)}</strong>.</p><p><a class="nx-assistant-next" href="https://wa.me/${targetNumber}?text=${encodeURIComponent('Hi Nexora Technologies, I have submitted enquiry ' + result.leadReference + ' and would like to discuss my project.')}" target="_blank" rel="noopener">Continue in WhatsApp (optional) ↗</a></p><button class="nx-assistant-back" type="button">Start a new enquiry ↻</button></div>`;
        body.querySelector('button').addEventListener('click', () => { Object.keys(state).forEach(key => delete state[key]); current = 0; render(); });
      } catch (err) {
        button.disabled = false;
        button.textContent = 'Try again ↻';
        error.textContent = err.message || 'Unable to send your enquiry. Please try again.';
      }
    });
  }
})();
