(() => {
  'use strict';
  const menuButton = document.getElementById('menu-toggle');
  const navigation = document.getElementById('main-nav');
  if (menuButton && navigation) {
    function setMenu(open) {
      navigation.classList.toggle('is-open', open);
      menuButton.setAttribute('aria-expanded', String(open));
      menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    }
    menuButton.addEventListener('click', () => setMenu(menuButton.getAttribute('aria-expanded') !== 'true'));
    navigation.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => setMenu(false)));
    document.addEventListener('click', (event) => {
      if (window.matchMedia('(max-width: 760px)').matches &&
          !navigation.contains(event.target) && !menuButton.contains(event.target)) setMenu(false);
    });
    document.addEventListener('keydown', (event) => { if (event.key === 'Escape') setMenu(false); });
  }

  const year = document.getElementById('current-year');
  if (year) year.textContent = String(new Date().getFullYear());
  const navTargets = {
    home: 'home', systems: 'systems', work: 'work', 'process-lab': 'work', play: 'play', method: 'method'
  };
  const sections = Array.from(document.querySelectorAll('main section[id]'));
  const navLinks = Array.from(document.querySelectorAll('.main-nav a'));
  if ('IntersectionObserver' in window && sections.length && navLinks.length) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const target = navTargets[entry.target.id] || entry.target.id;
        navLinks.forEach((link) => {
          const active = link.getAttribute('href') === '#' + target;
          if (active) link.setAttribute('aria-current', 'location');
          else link.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-35% 0px -55% 0px' });
    sections.forEach((section) => observer.observe(section));
  }
})();