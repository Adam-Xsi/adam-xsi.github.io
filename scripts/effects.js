(() => {
  'use strict';
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const canvas = document.getElementById('matrix-canvas');
  const hero = document.getElementById('home');
  const boot = document.getElementById('boot-screen');
  const ctx = canvas && canvas.getContext ? canvas.getContext('2d', { alpha: true }) : null;
  const glyphs = '0123456789ABCDEFアイウエオカキクケコサシスセソタチツテト';
  let width = 0, height = 0, ratio = 1, drops = [], lastFrame = 0, visible = true, raf = 0;

  function resize() {
    if (!canvas || !ctx) return;
    const rect = hero.getBoundingClientRect();
    width = Math.max(1, rect.width);
    height = Math.max(1, rect.height);
    ratio = Math.min(window.devicePixelRatio || 1, 1.35);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    const count = Math.min(92, Math.ceil(width / 20));
    drops = Array.from({ length: count }, () => Math.random() * (height / 18));
    ctx.clearRect(0, 0, width, height);
  }

  function draw(now) {
    raf = 0;
    if (!ctx || reduceMotion.matches || document.hidden || !visible) return;
    if (now - lastFrame < 38) { raf = window.requestAnimationFrame(draw); return; }
    lastFrame = now;
    ctx.fillStyle = 'rgba(4, 9, 6, 0.105)';
    ctx.fillRect(0, 0, width, height);
    ctx.font = '12px monospace';
    for (let i = 0; i < drops.length; i += 1) {
      const x = i * (width / drops.length);
      const y = drops[i] * 18;
      const glyph = glyphs[Math.floor(Math.random() * glyphs.length)];
      const alpha = 0.15 + Math.random() * 0.32;
      ctx.fillStyle = 'rgba(125, 255, 179, ' + alpha.toFixed(2) + ')';
      ctx.fillText(glyph, x, y);
      if (y > height && Math.random() > 0.976) drops[i] = -Math.random() * 12;
      drops[i] += 0.35 + Math.random() * 0.48;
    }
    raf = window.requestAnimationFrame(draw);
  }

  function start() {
    if (!ctx || reduceMotion.matches || document.hidden || !visible || raf) return;
    raf = window.requestAnimationFrame(draw);
  }
  function stop() {
    if (raf) window.cancelAnimationFrame(raf);
    raf = 0;
  }

  if (canvas && ctx && hero) {
    resize();
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver((entries) => {
        visible = entries.some((entry) => entry.isIntersecting);
        if (visible) start(); else stop();
      }, { threshold: 0.02 });
      observer.observe(hero);
    }
    window.addEventListener('resize', resize, { passive: true });
    document.addEventListener('visibilitychange', () => document.hidden ? stop() : start());
    reduceMotion.addEventListener('change', () => reduceMotion.matches ? stop() : start());
    start();
  }

  const revealItems = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion.matches) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -28px 0px' });
    revealItems.forEach((item) => revealObserver.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add('is-visible'));
  }

  if (boot) {
    let visited = false;
    try { visited = sessionStorage.getItem('xsi-intro-seen') === '1'; } catch (_) {}
    if (visited || reduceMotion.matches) {
      boot.remove();
    } else {
      try { sessionStorage.setItem('xsi-intro-seen', '1'); } catch (_) {}
      window.setTimeout(() => {
        boot.classList.add('is-hidden');
        window.setTimeout(() => boot.remove(), 420);
      }, 720);
    }
  }
})();