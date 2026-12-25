(() => {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const canvas = document.getElementById('matrix-canvas');
  const hero = document.getElementById('home');
  const boot = document.getElementById('boot-screen');
  const progress = document.getElementById('scroll-progress');
  const ctx = canvas && canvas.getContext ? canvas.getContext('2d', { alpha: true }) : null;
  const glyphs = '01 01 10 11 0 1 01 10';
  let width = 0;
  let height = 0;
  let ratio = 1;
  let streams = [];
  let lastFrame = 0;
  let visible = true;
  let raf = 0;
  let progressRaf = 0;

  function makeStreams() {
    const count = Math.min(88, Math.ceil(width / 22));
    streams = Array.from({ length: count }, (_, index) => ({
      x: index * (width / count),
      y: Math.random() * height,
      speed: 0.7 + Math.random() * 1.55,
      length: 5 + Math.floor(Math.random() * 13),
      tick: 0,
      brightness: 0.18 + Math.random() * 0.32
    }));
  }

  function resize() {
    if (!canvas || !ctx || !hero) return;
    const rect = hero.getBoundingClientRect();
    width = Math.max(1, rect.width);
    height = Math.max(1, rect.height);
    ratio = Math.min(window.devicePixelRatio || 1, 1.35);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    makeStreams();
    ctx.clearRect(0, 0, width, height);
  }

  function draw(now) {
    raf = 0;
    if (!ctx || reduceMotion.matches || document.hidden || !visible) return;
    if (now - lastFrame < 42) {
      raf = window.requestAnimationFrame(draw);
      return;
    }
    const elapsed = lastFrame ? Math.min(48, now - lastFrame) : 16;
    lastFrame = now;
    ctx.fillStyle = 'rgba(3, 8, 6, 0.19)';
    ctx.fillRect(0, 0, width, height);
    ctx.font = '12px ui-monospace, monospace';
    ctx.textAlign = 'center';

    streams.forEach((stream) => {
      stream.tick += elapsed * stream.speed * 0.00095;
      const row = Math.floor(stream.y / 17);
      const headY = stream.y;
      for (let part = stream.length; part >= 0; part -= 1) {
        const y = headY - part * 17;
        if (y < -16 || y > height + 12) continue;
        const glyphRaw = Math.floor(row + part + stream.tick * 20);
        const glyphIndex = ((glyphRaw % glyphs.length) + glyphs.length) % glyphs.length;
        const glyph = glyphs[glyphIndex] === ' ' ? (Math.random() > 0.5 ? '0' : '1') : glyphs[glyphIndex];
        const alpha = part === 0 ? 0.88 : Math.max(0.025, stream.brightness * (1 - part / (stream.length + 1)));
        ctx.fillStyle = part === 0
          ? 'rgba(214, 255, 232, 0.9)'
          : 'rgba(107, 255, 179, ' + alpha.toFixed(3) + ')';
        ctx.fillText(glyph, stream.x, y);
      }
      stream.y += stream.speed * (elapsed / 16) * 1.45;
      if (stream.y - stream.length * 17 > height && Math.random() > 0.94) {
        stream.y = -Math.random() * 240;
        stream.length = 5 + Math.floor(Math.random() * 13);
        stream.speed = 0.7 + Math.random() * 1.55;
      }
    });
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
        if (visible) start();
        else stop();
      }, { threshold: 0.02 });
      observer.observe(hero);
    }
    window.addEventListener('resize', resize, { passive: true });
    document.addEventListener('visibilitychange', () => document.hidden ? stop() : start());
    const motionChange = () => reduceMotion.matches ? stop() : start();
    if (reduceMotion.addEventListener) reduceMotion.addEventListener('change', motionChange);
    else if (reduceMotion.addListener) reduceMotion.addListener(motionChange);
    start();
  }

  if (hero && !reduceMotion.matches && window.matchMedia('(pointer: fine)').matches) {
    hero.addEventListener('pointermove', (event) => {
      const rect = hero.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      hero.style.setProperty('--pointer-x', x.toFixed(3));
      hero.style.setProperty('--pointer-y', y.toFixed(3));
    }, { passive: true });
    hero.addEventListener('pointerleave', () => {
      hero.style.setProperty('--pointer-x', '0');
      hero.style.setProperty('--pointer-y', '0');
    }, { passive: true });
  }

  function updateProgress() {
    progressRaf = 0;
    if (!progress) return;
    const available = document.documentElement.scrollHeight - window.innerHeight;
    const value = available > 0 ? Math.min(1, Math.max(0, window.scrollY / available)) : 0;
    progress.style.transform = 'scaleX(' + value.toFixed(4) + ')';
  }
  window.addEventListener('scroll', () => {
    if (!progressRaf) progressRaf = window.requestAnimationFrame(updateProgress);
  }, { passive: true });
  window.addEventListener('resize', updateProgress, { passive: true });
  updateProgress();

  const revealItems = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion.matches) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -26px 0px' });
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
