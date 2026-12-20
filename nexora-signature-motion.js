/* Nexora signature GSAP experience.
   Requires the existing GSAP + ScrollTrigger scripts already loaded by index.html.
   Progressive enhancement: if GSAP is unavailable, the page remains fully usable. */
(() => {
  'use strict';
  const boot = () => {
    const gsap = window.gsap;
    const ScrollTrigger = window.ScrollTrigger;
    if (!gsap || !ScrollTrigger) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const hero = document.querySelector('.hero');
    document.documentElement.classList.add('nx-gsap-ready');
    gsap.registerPlugin(ScrollTrigger);

    if (reduceMotion) {
      document.querySelectorAll('.nx-gsap-rule').forEach(rule => { rule.style.transform = 'scaleX(1)'; });
      return;
    }

    const mm = gsap.matchMedia();

    // A more deliberate first impression: staged hero content and a restrained visual entrance.
    if (hero) {
      const heroItems = hero.querySelectorAll('.hero-content > .eyebrow, .hero-content > h1, .hero-content > .hero-copy, .hero-content > .hero-actions, .hero-content > .hero-proof, .hero-content > .nx-brand-signal');
      gsap.fromTo(heroItems,
        { autoAlpha: 0, y: 26 },
        { autoAlpha: 1, y: 0, duration: .82, stagger: .105, ease: 'power3.out', clearProps: 'willChange' }
      );
      const art = hero.querySelector('.hero-art');
      if (art) {
        gsap.fromTo(art, { autoAlpha: .55, scale: .92, rotate: 1.5 }, {
          autoAlpha: 1, scale: 1, rotate: 0, duration: 1.25, delay: .2, ease: 'power3.out'
        });
        gsap.to(art, {
          y: -34, ease: 'none',
          scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: .8 }
        });
      }
    }
      // Signature motion: make the hero artwork feel alive without adding a 3D runtime.
      // The orbit CSS drift is disabled in the GSAP-enhanced state to avoid transform conflicts.
      gsap.utils.toArray('.orbit-one, .orbit-two, .orbit-three').forEach((orbit, index) => {
        gsap.to(orbit, {
          rotation: index === 1 ? -360 : 360,
          duration: [28, 36, 44][index],
          ease: 'none',
          repeat: -1,
          transformOrigin: '50% 50%'
        });
      });
      gsap.to('.core', {
        scale: 1.075,
        duration: 2.8,
        ease: 'sine.inOut',
        yoyo: true,
        repeat: -1,
        transformOrigin: '50% 50%'
      });
      gsap.utils.toArray('.hero-art .float-card').forEach((card, index) => {
        // Explicitly restore visibility; the legacy CSS float animation previously
        // competed with GSAP for the same transform and made these cards inconsistent.
        gsap.set(card, { autoAlpha: 1, x: 0, y: 0, rotation: 0, zIndex: 3 });
        gsap.fromTo(card, { autoAlpha: 0, y: index === 0 ? 18 : -18 }, {
          autoAlpha: 1, y: 0, duration: .75, delay: .65 + index * .18,
          ease: 'power3.out', clearProps: 'visibility'
        });
        gsap.to(card, {
          y: index === 0 ? -17 : 17,
          rotation: index === 0 ? -1.6 : 1.4,
          duration: 3.4 + index * .45,
          delay: 1.45 + index * .2,
          ease: 'sine.inOut',
          yoyo: true,
          repeat: -1
        });
      });
    if (hero) {
      const consoleBar = hero.querySelector('.hero-console');
      if (consoleBar) gsap.fromTo(consoleBar, { autoAlpha: 0, y: 14 }, {
        autoAlpha: 1, y: 0, duration: .8, delay: .55, ease: 'power2.out'
      });
    }

    // Clearly visible, staggered section/card entrances on both touch and desktop.
    const revealGroups = [
      // Existing business-site sections
      '.value-strip > div', '.project-card', '.service-row',
      '.process-grid > div', '.product-tile', '.trust-grid article',
      '.track-record-stat', '.intro-content',
      // Actual Nexora motion-suite components used in the current homepage
      '.nx-motion-reveal', '.nx-motion-world .nx-motion-card:not(.nx-motion-reveal)',
      '.nx-build-lab', '.nx-trust-commitment'
    ];
    const revealed = new Set();
    revealGroups.forEach(selector => {
      gsap.utils.toArray(selector).forEach((item, index) => {
        if (revealed.has(item)) return;
        revealed.add(item);
        gsap.fromTo(item,
          { autoAlpha: 0, y: 32, scale: .985 },
          {
            autoAlpha: 1, y: 0, scale: 1,
            duration: .82, delay: (index % 3) * .08,
            ease: 'power3.out',
            clearProps: 'transform',
            scrollTrigger: { trigger: item, start: 'top 90%', once: true }
          }
        );
      });
    });

    // Section titles get a clipped, editorial reveal rather than another generic fade.
    const headingSelectors = [
      '.intro-content h2', '.section-heading h2', '.track-record-heading h3',
      '.enquiry-intro h2', '.nx-final-cta h2', '.nx-motion-heading h2'
    ];
    document.querySelectorAll(headingSelectors.join(',')).forEach(heading => {
      if (heading.closest('.hero')) return;
      gsap.fromTo(heading,
        { clipPath: 'inset(0 0 100% 0)', y: 22 },
        {
          clipPath: 'inset(0 0 0% 0)', y: 0, duration: .9, ease: 'power3.out',
          scrollTrigger: { trigger: heading, start: 'top 86%', once: true }
        }
      );
    });

    // Section kicker underline grows as the section enters the viewport.
    document.querySelectorAll('.section-kicker, .enquiry-kicker, .nx-final-cta-kicker').forEach(kicker => {
      const rule = document.createElement('span');
      rule.className = 'nx-gsap-rule';
      rule.setAttribute('aria-hidden', 'true');
      kicker.insertAdjacentElement('afterend', rule);
      gsap.fromTo(rule, { scaleX: 0 }, {
        scaleX: 1, duration: .7, ease: 'power3.out',
        scrollTrigger: { trigger: kicker, start: 'top 88%', once: true }
      });
    });

    // Fine-pointer card response: a local light follows the pointer and the card lifts slightly.
    mm.add('(hover: hover) and (pointer: fine)', () => {
      const cards = document.querySelectorAll(
        '.project-card, .project-wide, .solution-card, .case-card, .package-card, .service-row, .nx-motion-card, .nx-build-visual, .process-grid > div, .track-record-stat, .value-strip > div'
      );
      cards.forEach(card => {
        card.classList.add('nx-gsap-card', 'nx-gsap-spotlight');
        const onMove = event => {
          const rect = card.getBoundingClientRect();
          card.style.setProperty('--nx-spot-x', (event.clientX - rect.left) + 'px');
          card.style.setProperty('--nx-spot-y', (event.clientY - rect.top) + 'px');
        };
        const onEnter = () => gsap.to(card, { scale: 1.012, duration: .28, ease: 'power2.out', overwrite: 'auto' });
        const onLeave = () => {
          gsap.to(card, { scale: 1, duration: .38, ease: 'power2.out', overwrite: 'auto' });
          card.style.removeProperty('--nx-spot-x');
          card.style.removeProperty('--nx-spot-y');
        };
        card.addEventListener('pointermove', onMove, { passive: true });
        card.addEventListener('pointerenter', onEnter);
        card.addEventListener('pointerleave', onLeave);
      });

      // Magnetic movement is limited to primary calls to action and kept intentionally subtle.
      document.querySelectorAll('.button-primary, .nav-cta').forEach(button => {
        button.classList.add('nx-gsap-magnetic');
        const move = event => {
          const rect = button.getBoundingClientRect();
          const dx = event.clientX - (rect.left + rect.width / 2);
          const dy = event.clientY - (rect.top + rect.height / 2);
          gsap.to(button, { x: dx * .08, y: dy * .12, duration: .35, ease: 'power3.out', overwrite: 'auto' });
        };
        const reset = () => gsap.to(button, { x: 0, y: 0, duration: .55, ease: 'elastic.out(1,.45)', overwrite: 'auto' });
        button.addEventListener('pointermove', move, { passive: true });
        button.addEventListener('pointerleave', reset);
        button.addEventListener('blur', reset);
      });
    });

    // Keep ScrollTrigger measurements accurate after fonts and images settle.
    const refresh = () => ScrollTrigger.refresh();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(refresh);
    window.addEventListener('load', refresh, { once: true });
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, { once: true });
  else boot();
})();
