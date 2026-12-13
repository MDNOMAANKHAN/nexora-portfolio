const menuToggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nav');
if (menuToggle && nav) {
  menuToggle.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    menuToggle.textContent = open ? '×' : '☰';
  });
  nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
    nav.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Open navigation');
    menuToggle.textContent = '☰';
  }));
}
const yearElement = document.getElementById('year');
if (yearElement) yearElement.textContent = new Date().getFullYear();


/* Project enquiry: prepare a WhatsApp draft for the visitor to review */
const inquiryForm = document.getElementById('project-inquiry');
if (inquiryForm) {
  inquiryForm.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!inquiryForm.reportValidity()) return;
    const formData = new FormData(inquiryForm);
    const name = String(formData.get('name') || '').trim();
    const business = String(formData.get('business') || '').trim();
    const phone = String(formData.get('phone') || '').trim();
    const email = String(formData.get('email') || '').trim();
    const budget = String(formData.get('budget') || '').trim();
    const project = String(formData.get('project') || '').trim();
    const details = String(formData.get('details') || '').trim();
    const consent = formData.get('privacyConsent') === 'yes';
    const lines = [
      'Hi Nexora Technologies, I would like to discuss a project.',
      '',
      'Name: ' + name,
      'Business: ' + business,
      'Contact number: ' + phone,
      email ? 'Email: ' + email : '',
      budget ? 'Estimated budget: ' + budget : '',
      'Project type: ' + project,
      details ? 'Project details: ' + details : '',
      consent ? 'Privacy notice: I have agreed that Nexora may use these details to respond to this enquiry.' : ''
    ].filter(Boolean);
    const url = 'https://wa.me/917330804540?text=' + encodeURIComponent(lines.join('\n'));
    window.open(url, '_blank', 'noopener,noreferrer');
  });
}


/* Fluid glass tap feedback: electric-blue contour + soft light ripple */
(() => {
  const selector = 'a,button,.project-card,.service-row,.process-grid>div,.value-strip>div,.product-tile,.solution-card,.case-card,.trust-grid article,.float-card';
  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll(selector).forEach((element) => {
    element.classList.add('nexora-interactive');
    if (!element.querySelector(':scope > .nexora-contour')) {
      const contour = document.createElement('span');
      contour.className = 'nexora-contour';
      contour.setAttribute('aria-hidden', 'true');
      const ripple = document.createElement('span');
      ripple.className = 'nexora-ripple';
      ripple.setAttribute('aria-hidden', 'true');
      element.append(contour, ripple);
    }
  });
  if (reducedMotion) return;
  document.addEventListener('pointerdown', (event) => {
    const target = event.target.closest('.nexora-interactive');
    if (!target) return;
    const rect = target.getBoundingClientRect();
    target.style.setProperty('--tap-x', ((event.clientX - rect.left) / rect.width * 100) + '%');
    target.style.setProperty('--tap-y', ((event.clientY - rect.top) / rect.height * 100) + '%');
    target.classList.remove('nexora-tapped');
    void target.offsetWidth;
    target.classList.add('nexora-tapped');
    window.setTimeout(() => target.classList.remove('nexora-tapped'), 1100);
  }, {passive:true});
})();


/* Subtle, performance-friendly scroll reveals; content stays visible without JS. */
(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion || !('IntersectionObserver' in window)) return;

  const targets = document.querySelectorAll(
    '.section-heading, .trust-heading, .project-card, .service-row, .process-grid > div, .value-strip > div, .product-tile, .solution-card, .case-card, .package-card, .testimonial-card, .faq-list details, .contact-panel, .inquiry-panel, .track-record-stat'
  );
  if (!targets.length) return;

  targets.forEach((element) => element.classList.add('scroll-reveal'));
  document.documentElement.classList.add('reveal-enabled');

  const observer = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      currentObserver.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -36px 0px' });

  targets.forEach((element) => observer.observe(element));
})();


/* Nexora Smart Project Advisor — transparent, local guided matching (no external AI/API call). */
(() => {
  const form = document.querySelector('.recommendation-panel');
  if (!form) return;
  const business = document.getElementById('advisor-business');
  const goal = document.getElementById('advisor-goal');
  const complexity = document.getElementById('advisor-complexity');
  const submit = document.getElementById('advisor-submit');
  const result = document.getElementById('advisor-result');
  const reset = document.getElementById('advisor-reset');
  const contact = document.getElementById('advisor-contact');
  const title = document.getElementById('advisor-result-title');
  const summary = document.getElementById('advisor-result-summary');
  const reasons = document.getElementById('advisor-result-reasons');
  const includes = document.getElementById('advisor-result-includes');
  const enquiryType = document.getElementById('inquiry-type');
  const enquiryDetails = document.getElementById('inquiry-details');
  const resultPrice = document.getElementById('advisor-result-price');
  const resultPackage = document.getElementById('advisor-result-package');

  const recommendations = {
    ordering: {
      title: 'Online Ordering System',
      summary: 'A dynamic ordering experience is the right fit when customers need to browse items, build an order and send it to your business online.',
      reasons: ['Your goal includes taking orders or accepting customer checkout online.', 'An ordering workflow needs structured product or menu data, order capture and a staff process for handling incoming orders.'],
      includes: ['Mobile-friendly menu or product catalogue', 'Customer order submission and confirmation flow', 'Basic staff order-management view', 'Payment gateway integration only when separately agreed and configured']
    },
    website: {
      title: 'Business Website',
      summary: 'A polished, mobile-first website is the strongest starting point for making your business easier to discover and contact.',
      reasons: ['Your priority is a clear online presence and a straightforward customer journey.', 'A focused website can explain your services, answer common questions and make contacting you simple.'],
      includes: ['Up to 5 agreed pages with responsive layouts', 'Clear contact, call or WhatsApp enquiry actions', 'Page titles, metadata and essential technical SEO setup']
    },
    growth: {
      title: 'Business Plus Website',
      summary: 'A broader website with stronger content structure and enquiry paths can support customer discovery as your business grows.',
      reasons: ['Your goal needs more than a basic online brochure.', 'Dedicated service, product or location content can help visitors find the information relevant to them.'],
      includes: ['Up to 8 agreed pages and expanded content sections', 'Service or location pages and a useful FAQ section', 'Enhanced enquiry calls to action and launch handover']
    },
    application: {
      title: 'Custom Web Application',
      summary: 'A purpose-built application is a better fit when customers or staff need to complete tasks, manage information or follow a defined workflow.',
      reasons: ['Your answers point to interactive tasks or repeatable business processes.', 'A custom application can be scoped around the way your team actually works instead of forcing a generic template.'],
      includes: ['Requirements and workflow discovery', 'Custom screens, forms and role-based access where needed', 'Database, integrations, security, testing and deployment planning']
    },
    booking: {
      title: 'Booking & Management System',
      summary: 'A booking-focused system can help customers request a slot while giving your team a clearer way to manage appointments or daily operations.',
      reasons: ['Online bookings or appointment handling are central to your goal.', 'A workflow-led solution can reduce manual coordination and keep booking information organised.'],
      includes: ['Customer booking or enquiry flow', 'Staff-facing schedule or management view', 'Notifications and integrations defined during scoping']
    },
    redesign: {
      title: 'Website Redesign',
      summary: 'A considered redesign can improve clarity, mobile usability and the path from first visit to customer enquiry.',
      reasons: ['You already have a website but want it to work harder for your business.', 'The first step is reviewing the current content, structure and conversion journey before deciding what to rebuild.'],
      includes: ['Review of existing pages and user journeys', 'Updated responsive interface and clearer calls to action', 'SEO-aware migration and launch checks where applicable']
    }
  };

  function recommend() {
    if (!business.value || !goal.value || !complexity.value) {
      [business, goal, complexity].forEach(field => {
        field.setAttribute('aria-invalid', field.value ? 'false' : 'true');
      });
      const firstMissing = [business, goal, complexity].find(field => !field.value);
      firstMissing?.focus();
      return;
    }
    [business, goal, complexity].forEach(field => field.setAttribute('aria-invalid', 'false'));

    let key = 'website';
    if (goal.value === 'booking') key = 'booking';
    else if (goal.value === 'orders' || goal.value === 'payments') key = 'ordering';
    else if (goal.value === 'operations' || complexity.value === 'workflow') key = 'application';
    else if (goal.value === 'commerce' && complexity.value !== 'simple') key = 'application';
    else if (complexity.value === 'interactive' && ['leads', 'commerce'].includes(goal.value)) key = 'application';
    else if (goal.value === 'redesign') key = 'redesign';
    else if (goal.value === 'leads' || (goal.value === 'commerce' && complexity.value === 'simple') || (goal.value === 'presence' && business.value !== 'other')) key = 'growth';
    if (complexity.value === 'simple' && ['presence', 'leads', 'commerce', 'redesign'].includes(goal.value) && goal.value !== 'leads') key = goal.value === 'redesign' ? 'redesign' : 'website';

    const item = recommendations[key];
    const dynamicPackage = key === 'application' || key === 'booking' || key === 'ordering';
    const packagePrice = dynamicPackage ? '₹20,000' : '₹10,000';
    const packageName = dynamicPackage ? 'Dynamic Website' : 'Static Website';
    const businessLabel = business.options[business.selectedIndex].text;
    const goalLabel = goal.options[goal.selectedIndex].text;
    title.textContent = item.title;
    summary.textContent = item.summary;
    if (resultPrice) resultPrice.textContent = packagePrice;
    if (resultPackage) resultPackage.textContent = packageName + ' · one-time website build';
    reasons.replaceChildren(...item.reasons.map(text => {
      const li = document.createElement('li'); li.textContent = text; return li;
    }));
    includes.replaceChildren(...item.includes.map(text => {
      const li = document.createElement('li'); li.textContent = text; return li;
    }));
    const enquiryValue = key === 'booking' ? 'Booking or management system' : key === 'ordering' ? 'Online ordering system' : key === 'application' ? 'Custom web application' : key === 'redesign' ? 'Website redesign' : 'Business website';
    const detailsText = 'Nexora website scope scanner recommendation: ' + item.title + '. Package: ' + packageName + '. Package price: ' + packagePrice + '. Business type: ' + businessLabel + '. Main goal: ' + goalLabel + '. Preferred complexity: ' + complexity.options[complexity.selectedIndex].text + '. Suggested direction: ' + item.summary;
    contact.dataset.project = enquiryValue;
    contact.dataset.details = detailsText;
    result.hidden = false;
    result.scrollIntoView({behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'nearest'});
  }

  submit.addEventListener('click', recommend);
  reset.addEventListener('click', () => {
    result.hidden = true;
    [business, goal, complexity].forEach(field => { field.value = ''; field.removeAttribute('aria-invalid'); });
    business.focus();
  });
  contact.addEventListener('click', () => {
    if (enquiryType && contact.dataset.project) enquiryType.value = contact.dataset.project;
    if (enquiryDetails && contact.dataset.details) enquiryDetails.value = contact.dataset.details;
  });
  [business, goal, complexity].forEach(field => field.addEventListener('change', () => field.removeAttribute('aria-invalid')));
})();
