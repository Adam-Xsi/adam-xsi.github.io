(() => {
  'use strict';
  const core = window.EveCore;
  const launcher = document.getElementById('eve-launcher');
  const panel = document.getElementById('eve-panel');
  const closeButton = document.getElementById('eve-close');
  const form = document.getElementById('eve-form');
  const input = document.getElementById('eve-input');
  const messages = document.getElementById('eve-messages');
  if (!core || !launcher || !panel || !closeButton || !form || !input || !messages) return;
  let isOpen = false;

  function addMessage(role, text, links) {
    const item = document.createElement('div');
    item.className = 'eve-message' + (role === 'user' ? ' is-user' : '');
    const bubble = document.createElement('div');
    bubble.className = 'eve-message-bubble';
    bubble.textContent = text;
    item.appendChild(bubble);
    if (Array.isArray(links) && links.length) {
      const linkRow = document.createElement('div');
      linkRow.className = 'eve-message-links';
      links.forEach((link) => {
        if (!link || !/^https:\/\//i.test(link.url || '')) return;
        const anchor = document.createElement('a');
        anchor.href = link.url;
        anchor.target = '_blank';
        anchor.rel = 'noopener noreferrer';
        anchor.textContent = link.label || 'Open link';
        linkRow.appendChild(anchor);
      });
      if (linkRow.childElementCount) item.appendChild(linkRow);
    }
    messages.appendChild(item);
    messages.scrollTop = messages.scrollHeight;
  }

  function openPanel() {
    isOpen = true;
    panel.hidden = false;
    panel.setAttribute('aria-hidden', 'false');
    launcher.setAttribute('aria-expanded', 'true');
    window.setTimeout(() => input.focus({ preventScroll: true }), 50);
  }
  function closePanel() {
    isOpen = false;
    panel.hidden = true;
    panel.setAttribute('aria-hidden', 'true');
    launcher.setAttribute('aria-expanded', 'false');
    launcher.focus({ preventScroll: true });
  }
  function respond(raw) {
    const text = String(raw || '').trim();
    if (!text) return;
    addMessage('user', text);
    input.value = '';
    const answer = core.makeReply(text);
    window.setTimeout(() => addMessage('assistant', answer.text, answer.links), 190);
  }

  launcher.addEventListener('click', () => isOpen ? closePanel() : openPanel());
  closeButton.addEventListener('click', closePanel);
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    respond(input.value);
  });
  document.querySelectorAll('[data-eve-prompt]').forEach((button) => {
    button.addEventListener('click', () => {
      if (!isOpen) openPanel();
      respond(button.dataset.evePrompt || '');
    });
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && isOpen) {
      event.preventDefault();
      closePanel();
    }
  });

  addMessage('assistant', 'Hello. I’m Eve — a local guide for this site. I can introduce the Process Simulator, explain the scientific approach, and help you find the public links. No remote AI or API is connected.');
})();