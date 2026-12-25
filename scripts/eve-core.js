(function (root) {
  'use strict';
  const intents = [
    { key: 'greeting', pattern: /^(hi|hello|hey|yo|good morning|good evening|привет|здравствуй|здравствуйте|добрый день|доброе утро|добрый вечер)(?:\s+eve)?[!.\s]*$/i,
      replies: [
        'Hello. I’m Eve — a small local guide for this digital space. What would you like to explore?',
        'Hey. The signal is clear. I can guide you around the projects, the model, and the interactive experiments.',
        'Hello. I’m here to help you navigate the site and discover what is inside.'
      ] },
    { key: 'help', pattern: /(help|what can you do|how does this work|помощ|что умеешь|что ты умеешь|справк|как пользоваться)/i,
      replies: [
        'I can explain the sections of this site, introduce the Process Simulator, describe the model’s assumptions, and point you to the public GitHub and X links. I use prepared responses in your browser, not a remote AI service.',
        'I’m a local guide, not a general-purpose chatbot. Try asking about Process Simulator, the scientific approach, the project repository, or the X profile.'
      ] },
    { key: 'identity', pattern: /(who are you|what is eve|are you ai|кто ты|кто такая ева|ты ии|ты искусственный интеллект)/i,
      replies: [
        'I’m Eve, a lightweight interactive guide built with JavaScript. I recognise a small set of topics and choose from prepared responses. I do not use an LLM, external AI API, or server-side conversation service.',
        'I’m a local website assistant. My replies come from predefined topic patterns and response sets — no remote inference or visitor profiling.'
      ] },
    { key: 'project', pattern: /(process simulator|semiconductor|etch|deposition|process model|симулятор|полупровод|травлен|осажден|осаждение)/i,
      replies: [
        'Process Simulator is an educational model for semiconductor etching and deposition, implemented in Python. Its simplified model uses temperature, pressure, process time, and gas flow. The preview on this page follows the repository equations.',
        'The project models an Arrhenius-type etch rate and a simplified deposition thickness. It is a single-step educational model, not a calibrated industrial fab simulator or a plasma-chemistry solver.'
      ],
      links: [{ label: 'Open Process Simulator on GitHub', url: 'https://github.com/Adam-Xsi/process-simulator' }] },
    { key: 'science', pattern: /(scientific|science|evidence|method|assumption|model limit|науч|доказатель|метод|ограничен|предположен)/i,
      replies: [
        'The approach is to separate observed evidence, model output, interpretation, and speculation. Make assumptions, units, and boundary conditions visible; compare alternatives; and remain open to correction.',
        'A useful model is not the same as reality. State what is known, what has been assumed, and where the model stops being reliable.'
      ] },
    { key: 'x', pattern: /(^|\b)(x|twitter|твиттер|аккаунт)(\b|$)/i,
      replies: ['The public X profile is linked here. I can open the profile for you, but I do not read or index its timeline.'],
      links: [{ label: 'Open X profile', url: 'https://x.com/AdamXMars' }] },
    { key: 'github', pattern: /(github|git hub|repository|repo|source code|гитхаб|репозитор|исходн)/i,
      replies: ['The public GitHub profile contains the project repositories. The featured Process Simulator repository is linked in the Work section.'],
      links: [
        { label: 'GitHub profile', url: 'https://github.com/Adam-Xsi' },
        { label: 'Process Simulator', url: 'https://github.com/Adam-Xsi/process-simulator' }
      ] },
    { key: 'topics', pattern: /(intelligence|superintelligence|singularity|engineering|business|space|energy|интеллект|сверхинтеллект|сингуляр|инженер|бизнес|космос|энерг)/i,
      replies: [
        'The site brings together three domains: intelligence and capable systems, engineering and measurable experiments, and business as the discipline of turning ideas into durable products and infrastructure. These are broad interests, not claims that a particular forecast is certain.',
        'The three connected fields are intelligence, engineering, and business. The interesting questions often appear where their constraints and possibilities meet.'
      ] }
  ];

  function normalize(value) {
    return String(value || '').trim().replace(/\s+/g, ' ').toLowerCase();
  }
  function detectIntent(value) {
    const text = normalize(value);
    if (!text) return 'empty';
    for (const intent of intents) if (intent.pattern.test(text)) return intent.key;
    return 'fallback';
  }
  function makeReply(value, random) {
    const key = detectIntent(value);
    if (key === 'empty') return { intent: key, text: 'Write a topic or choose one of the suggestions below.' };
    const intent = intents.find((entry) => entry.key === key);
    if (!intent) return {
      intent: 'fallback',
      text: 'I’m a small offline guide, so I can’t answer arbitrary questions. I can help with the Process Simulator, the site’s scientific approach, and the public project links. Try “help” to see the topics I recognise.'
    };
    const choose = typeof random === 'function' ? random : Math.random;
    const index = Math.min(intent.replies.length - 1, Math.floor(choose() * intent.replies.length));
    return { intent: key, text: intent.replies[index], links: intent.links || [], suggestions: intent.suggestions || [] };
  }
  const api = Object.freeze({ normalize: normalize, detectIntent: detectIntent, makeReply: makeReply });
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.EveCore = api;
})(typeof window !== 'undefined' ? window : null);