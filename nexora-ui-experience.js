/* Nexora UI experience: visible reveals, responsive interaction and accessible chat controls. */
(() => {
  'use strict';
  const root = document.documentElement;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  // Reveal the actual components used by the current homepage, not placeholder selectors.
  const revealSelectors = [
    '.section-heading', '.intro-content', '.track-record',
    '.value-strip > div', '.package-card', '.solution-card',
    '.project-card', '.project-wide', '.service-row',
    '.process-grid > div', '.testimonial-card', '.trust-grid article',
    '.faq-list details', '.nx-motion-card', '.nx-final-cta',
    '.contact .enquiry-shell', '.contact-details'
  ];
  const revealItems = [...new Set(revealSelectors.flatMap(selector => [...document.querySelectorAll(selector)]))];
  if (!reduced && 'IntersectionObserver' in window && revealItems.length) {
    root.classList.add('nx-ui-ready');
    revealItems.forEach((item, index) => {
      item.classList.add('nx-ui-reveal');
      item.style.setProperty('--nx-ui-delay', ((index % 4) * 75) + 'ms');
      if (item.matches('.package-card, .solution-card, .project-card, .nx-motion-card')) item.classList.add('nx-ui-reveal-scale');
    });
    const observer = new IntersectionObserver((entries, current) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('nx-ui-visible');
        current.unobserve(entry.target);
      });
    }, { threshold: .12, rootMargin: '0px 0px -48px 0px' });
    revealItems.forEach(item => observer.observe(item));
  }

  // Add consistent interaction affordances without replacing existing event handlers.
  const interactiveCards = document.querySelectorAll(
    '.package-card, .solution-card, .project-card, .project-wide, .service-row, .testimonial-card, .trust-grid article, .nx-motion-card, .process-grid > div, .value-strip > div'
  );
  interactiveCards.forEach(card => card.classList.add('nx-ui-card'));

  if (!reduced && finePointer) {
    interactiveCards.forEach(card => {
      card.addEventListener('pointermove', event => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--nx-ui-pointer-x', ((event.clientX - rect.left) / rect.width * 100) + '%');
        card.style.setProperty('--nx-ui-pointer-y', ((event.clientY - rect.top) / rect.height * 100) + '%');
      }, { passive: true });
      card.addEventListener('pointerleave', () => {
        card.style.removeProperty('--nx-ui-pointer-x');
        card.style.removeProperty('--nx-ui-pointer-y');
      });
    });

    document.querySelectorAll('.button-primary, .nav-cta, .recommendation-submit').forEach(button => {
      button.addEventListener('pointermove', event => {
        const rect = button.getBoundingClientRect();
        const dx = event.clientX - rect.left - rect.width / 2;
        const dy = event.clientY - rect.top - rect.height / 2;
        button.style.setProperty('--nx-magnet-x', (dx * .045).toFixed(1) + 'px');
        button.style.setProperty('--nx-magnet-y', (dy * .07).toFixed(1) + 'px');
        button.style.translate = 'var(--nx-magnet-x) var(--nx-magnet-y)';
      }, { passive: true });
      const reset = () => { button.style.removeProperty('translate'); button.style.removeProperty('--nx-magnet-x'); button.style.removeProperty('--nx-magnet-y'); };
      button.addEventListener('pointerleave', reset);
      button.addEventListener('blur', reset);
    });
  }

  // Explicit loading feedback for existing project actions; all original handlers remain intact.
  const advisorButton = document.querySelector('#advisor-submit');
  if (advisorButton) advisorButton.addEventListener('click', () => {
    if (!document.querySelector('#advisor-business')?.value ||
        !document.querySelector('#advisor-goal')?.value ||
        !document.querySelector('#advisor-complexity')?.value) return;
    advisorButton.classList.add('nx-ui-loading');
    advisorButton.setAttribute('aria-busy', 'true');
    window.setTimeout(() => {
      advisorButton.classList.remove('nx-ui-loading');
      advisorButton.removeAttribute('aria-busy');
    }, 650);
  });

  document.querySelectorAll('#project-inquiry, .nx-prompt-form').forEach(form => {
    form.addEventListener('submit', () => {
      if (form.reportValidity && !form.reportValidity()) return;
      const button = form.querySelector('button[type="submit"]');
      if (!button) return;
      const original = button.innerHTML;
      button.classList.add('nx-ui-loading');
      button.setAttribute('aria-busy', 'true');
      button.disabled = true;
      button.textContent = form.id === 'project-inquiry' ? 'Preparing WhatsApp…' : 'Opening assistant…';
      window.setTimeout(() => {
        button.innerHTML = original;
        button.classList.remove('nx-ui-loading');
        button.removeAttribute('aria-busy');
        button.disabled = false;
      }, 1500);
    }, { capture: true });
  });

  // Make the existing AI panel behave like a well-mannered dialog on keyboard and touch.
  const launcher = document.querySelector('.nx-chat-launcher');
  const panel = document.querySelector('.nx-chat-panel');
  const close = document.querySelector('.nx-chat-close');
  if (launcher && panel) {
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'false');
    const closePanel = () => {
      if (!panel.classList.contains('is-open')) return;
      panel.classList.remove('is-open');
      launcher.setAttribute('aria-expanded', 'false');
      launcher.focus();
    };
    close?.addEventListener('click', closePanel);
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && panel.classList.contains('is-open')) closePanel();
      if (event.key !== 'Tab' || !panel.classList.contains('is-open')) return;
      const focusable = [...panel.querySelectorAll('button:not([disabled]), textarea:not([disabled]), input:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])')]
        .filter(element => element.offsetParent !== null);
      if (!focusable.length) return;
      const first = focusable[0], last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    });
  }

  // Outside tap closes the mobile menu; the existing menu script still owns open/close state.
  const nav = document.querySelector('.nav');
  const menuToggle = document.querySelector('.menu-toggle');
  document.addEventListener('pointerdown', event => {
    if (!nav || !menuToggle || menuToggle.getAttribute('aria-expanded') !== 'true') return;
    if (!nav.contains(event.target) && !menuToggle.contains(event.target)) {
      menuToggle.click();
    }
  });

  // Keep a clear current-page scroll cue for long-form pages.
  if (!document.querySelector('.scroll-progress')) {
    const progress = document.createElement('div');
    progress.className = 'scroll-progress';
    progress.setAttribute('aria-hidden', 'true');
    document.body.append(progress);
  }
})();
