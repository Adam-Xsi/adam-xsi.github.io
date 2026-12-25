# XSI — Systems in Motion

A premium, matrix-inspired personal website exploring intelligence, engineering, and business. The project is static, modular, and intentionally dependency-free.

## Experience

- Cinematic first screen with a restrained Matrix-style character field, radar geometry, and a short first-visit reveal.
- Deep graphite surfaces, emerald and cyan light, technical labels, and responsive editorial sections.
- Three connected domains: intelligence, engineering, and business.
- A real browser-side Process Simulator preview matching the equations in Adam's Python repository.
- Two local mini-games: a growing sequence-memory protocol and a reaction-time test.
- Eve, a lightweight local JavaScript guide using intent recognition and prepared response variations.
- No third-party runtime libraries, analytics, visitor profiling, AI inference, or chat API.

## Architecture

| Path | Purpose |
| --- | --- |
| `index.html` | Semantic page structure, navigation, project, games, Eve panel |
| `styles.css` | Design tokens, layout, components, responsive rules, reduced-motion support |
| `scripts/effects.js` | Matrix canvas, first-visit reveal, visibility-aware effects, section reveals |
| `scripts/process-model.js` | Validated, testable scientific model equations and parameter limits |
| `scripts/lab.js` | Responsive canvas plot and parameter controls |
| `scripts/games.js` | Sequence memory and reaction-time games |
| `scripts/eve-core.js` | Testable intent matching and prepared response sets |
| `scripts/eve-ui.js` | Eve conversation interface; local DOM only |
| `scripts/app.js` | Navigation and page-level behaviour |
| `knowledge/adam.json` | Curated reference material retained for future static content work |
| `tests/eve-core.test.js` | Deterministic unit tests for Eve's intent engine |

## Eve is not an AI service

Eve executes entirely in the browser. She recognises a known set of greetings and topics, then selects a prepared response. The current implementation does not call an LLM, AI provider, remote API, serverless function, or conversation database. Unsupported questions receive an honest limitation message.

Eve can introduce the Process Simulator, explain the site's scientific approach, and link visitors to the public GitHub and X profiles. She does not access or index the X timeline. Conversation text is kept in the current page memory only.

## Process Simulator model

The preview mirrors the simplified equations in [Adam-Xsi/process-simulator](https://github.com/Adam-Xsi/process-simulator):

- Etch rate: ( r = k \cdot F \cdot \exp(-E_a/(k_B T)) \cdot \sqrt{P/100} )
- Deposited thickness: ( d = r \cdot 0.3 \cdot t )
- (k = 0.02), (E_a = 0.5\,eV), and (k_B = 8.617\times10^{-5}\,eV/K).

The preview retains the repository's input ranges: 300–800 K, 10–200 Pa, 10–300 s, and 10–300 sccm.

This is a simplified, single-step educational model. It is not calibrated against industrial fabrication data, does not model plasma chemistry or chamber geometry, and does not produce measured manufacturing results. The interface labels this limitation explicitly.

## Performance and accessibility

- No framework, bundler, package installation, remote font dependency, or third-party runtime script.
- The Matrix canvas uses a capped pixel ratio and draw rate, and pauses when the hero leaves view or the browser tab is hidden.
- Decorative motion respects `prefers-reduced-motion`.
- Content and links remain available when decorative effects are disabled.
- Semantic landmarks, keyboard-operable controls, visible focus states, responsive layouts, and readable contrast are included.

Core Web Vitals are targets to measure after deployment, not reported measurements:
- LCP ≤ 2.5 s
- INP ≤ 200 ms
- CLS ≤ 0.1

Run Lighthouse on both mobile and desktop after publishing, and inspect real-device results before treating these targets as achieved.

## Run locally

Open `index.html` in a modern browser. Everything on the page is client-side.

Run the deterministic intent tests with Node.js:

    node --test tests/eve-core.test.js

No build command is required.

## Deployment

This repository, `Adam-Xsi/adam-xsi.github.io`, is already named as a GitHub Pages user site. In GitHub, open **Settings → Pages**, select **Deploy from a branch**, choose `main`, and select the repository root. No Cloudflare credentials, Vercel environment variables, or server-side API deployment are required.

The same static project can be hosted on any static web host.

## Public links

- GitHub profile: https://github.com/Adam-Xsi
- Process Simulator: https://github.com/Adam-Xsi/process-simulator
- X profile: https://x.com/AdamXMars
