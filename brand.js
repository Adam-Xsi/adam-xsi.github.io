(() => {
  'use strict';

  const boot = document.getElementById('boot-screen');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const dismissBoot = () => {
    if (!boot || boot.dataset.dismissed === 'true') return;
    boot.dataset.dismissed = 'true';
    boot.classList.add('is-hidden');
    window.setTimeout(() => boot.remove(), 560);
  };

  if (boot) {
    let seen = false;
    try { seen = sessionStorage.getItem('adam-intro-seen') === '1'; } catch (_) { /* Storage may be unavailable. */ }
    if (seen || reduceMotion) {
      boot.remove();
    } else {
      try { sessionStorage.setItem('adam-intro-seen', '1'); } catch (_) { /* The intro remains brief without storage. */ }
      const reveal = () => window.setTimeout(dismissBoot, 280);
      if (document.readyState === 'complete') reveal();
      else window.addEventListener('load', reveal, { once: true });
      window.setTimeout(dismissBoot, 1500);
    }
  }

  const area = document.getElementById('brand-area');
  const trigger = document.getElementById('brand-trigger');
  const menu = document.getElementById('brand-menu');
  if (!area || !trigger || !menu) return;

  const setOpen = (open, returnFocus = false) => {
    menu.hidden = !open;
    trigger.setAttribute('aria-expanded', String(open));
    if (open) {
      const firstLink = menu.querySelector('a');
      if (firstLink) firstLink.focus({ preventScroll: true });
    } else if (returnFocus) {
      trigger.focus({ preventScroll: true });
    }
  };

  trigger.addEventListener('click', () => setOpen(menu.hidden));
  document.addEventListener('pointerdown', (event) => {
    if (!menu.hidden && !area.contains(event.target)) setOpen(false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !menu.hidden) {
      event.preventDefault();
      setOpen(false, true);
    }
  });
  menu.addEventListener('click', (event) => {
    if (event.target.closest('a')) setOpen(false);
  });
})();
