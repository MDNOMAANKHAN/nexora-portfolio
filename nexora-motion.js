/* Lightweight premium motion: scroll progress, pointer parallax and restrained card tilt. */
(() => {
  const root = document.documentElement;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const progress = document.createElement('div');
  progress.className = 'scroll-progress';
  progress.setAttribute('aria-hidden', 'true');
  document.body.append(progress);

  let scrollTicking = false;
  const updateProgress = () => {
    const range = root.scrollHeight - window.innerHeight;
    const amount = range > 0 ? window.scrollY / range : 0;
    root.style.setProperty('--scroll-progress', String(Math.min(1, Math.max(0, amount))));
    scrollTicking = false;
  };
  const onScroll = () => {
    if (scrollTicking) return;
    scrollTicking = true;
    window.requestAnimationFrame(updateProgress);
  };
  let scrollStopTimer;
  const markScrollActivity = () => {
    root.classList.add('is-scrolling');
    window.clearTimeout(scrollStopTimer);
    scrollStopTimer = window.setTimeout(() => root.classList.remove('is-scrolling'), 220);
  };
  window.addEventListener('scroll', () => {
    markScrollActivity();
    onScroll();
  }, { passive: true });
  updateProgress();

  if (reduce) return;
  root.classList.add('motion-ready');

  const heroArt = document.querySelector('.hero-art');
  if (heroArt && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const orbits = heroArt.querySelectorAll('.orbit');
    heroArt.addEventListener('pointermove', (event) => {
      const rect = heroArt.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      orbits.forEach((orbit, index) => {
        const depth = (index + 1) * 7;
        orbit.style.setProperty('--parallax-x', (x * depth).toFixed(2) + 'px');
        orbit.style.setProperty('--parallax-y', (y * depth).toFixed(2) + 'px');
      });
    });
    heroArt.addEventListener('pointerleave', () => {
      orbits.forEach((orbit) => {
        orbit.style.setProperty('--parallax-x', '0px');
        orbit.style.setProperty('--parallax-y', '0px');
      });
    });
  }

  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const cards = document.querySelectorAll('.solution-card,.package-card,.testimonial-card,.trust-grid article');
  cards.forEach((card) => {
    card.classList.add('nexora-tilt');
    card.addEventListener('pointermove', (event) => {
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = 'perspective(900px) rotateX(' + (-y * 2.8).toFixed(2) + 'deg) rotateY(' + (x * 3.2).toFixed(2) + 'deg) translateY(-3px)';
    });
    card.addEventListener('pointerleave', () => {
      card.style.transform = '';
    });
  });
})();
