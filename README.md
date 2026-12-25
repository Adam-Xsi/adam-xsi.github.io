# XSI — Systems in Motion

A premium, Matrix-inspired personal website exploring intelligence, engineering, and business. The project is static, modular, and intentionally dependency-free.

## Experience

- Cinematic first screen with custom binary/Matrix rain, radar geometry, a lightweight first-visit reveal, and scroll progress.
- Restrained graphite surfaces, emerald/cyan light, technical editorial typography, and responsive layouts.
- Three connected domains: intelligence, engineering, and business.
- Browser-side Process Simulator preview matching the equations in Adam's Python repository.
- An original 2D arcade fighting arena: Nova vs. Warden, with keyboard/touch controls, spacing, attacks, guard, hit-stun, chained combo cancels after clean hits, a charge meter, special attacks, a CPU opponent, and best-of-three rounds.
- Eve, a lightweight local JavaScript guide using intent recognition and prepared response variations.
- No third-party runtime libraries, analytics, visitor profiling, AI inference, or chat API.

## Architecture

| Path | Purpose |
| --- | --- |
| index.html | Semantic page structure, navigation, projects, combat arena, and Eve panel |
| styles.css | Design tokens, layout, components, arena UI, responsive rules, and reduced-motion support |
| scripts/effects.js | Matrix rain, parallax, scroll progress, first-visit reveal, and section reveals |
| scripts/process-model.js | Validated, testable scientific model equations and parameter limits |
| scripts/lab.js | Responsive canvas plot and parameter controls |
| scripts/fight-core.js | Pure combat rules, hit ranges, damage, guard chip, combo timing, and match state helpers |
| scripts/fight.js | Canvas renderer, original vector fighters, arena physics, CPU opponent, input, particles, and HUD |
| scripts/eve-core.js | Testable intent matching and prepared response sets |
| scripts/eve-ui.js | Eve conversation interface; local DOM only |
| scripts/app.js | Navigation and page-level behaviour |
| knowledge/adam.json | Curated reference material retained for future static content work |
| tests/*.test.js | Deterministic unit tests for Eve, the process model, and combat rules |

## Combat controls

- **A / D** or left/right arrows: move.
- **W** or up arrow: jump.
- **S** or down arrow: guard.
- **J**: light punch; **K**: heavy strike; **L**: kick.
- **U**: Overdrive special (requires 55% meter).
- Touch controls are available beneath the arena on smaller screens.

Clean hits briefly open a cancel window so the next attack can chain before the previous move's full recovery ends. The opponent is a local rule-based CPU, not a networked player. The fighters and stage are drawn procedurally with Canvas 2D; no copyrighted game characters, game sprites, music, or external game assets are bundled. The mechanics are an original, compact arcade-fighting prototype, not a commercial fighting-game engine.

## Eve is not an AI service

Eve executes entirely in the browser. She recognises a known set of greetings and topics, then selects a prepared response. The current implementation does not call an LLM, AI provider, remote API, serverless function, or conversation database. Unsupported questions receive an honest limitation message.

Eve can introduce the Process Simulator, explain the site's scientific approach, and link visitors to the public GitHub and X profiles. She does not access or index the X timeline. Conversation text is kept in the current page memory only.

## Process Simulator model

The preview mirrors the simplified equations in [Adam-Xsi/process-simulator](https://github.com/Adam-Xsi/process-simulator):

- Etch rate: r = k × F × exp(−Ea / (kB × T)) × √(P / 100)
- Deposited thickness: d = r × 0.3 × t
- Constants: k = 0.02, Ea = 0.5 eV, and kB = 8.617 × 10⁻⁵ eV/K.

The preview retains the repository's input ranges: 300–800 K, 10–200 Pa, 10–300 s, and 10–300 sccm.

This is a simplified, single-step educational model. It is not calibrated against industrial fabrication data, does not model plasma chemistry or chamber geometry, and does not produce measured manufacturing results. The interface labels this limitation explicitly.

## Performance and accessibility

- No framework, bundler, package installation, remote font dependency, or third-party runtime script.
- Matrix rain is capped by pixel ratio and frame rate, and pauses when the hero leaves view or the browser tab is hidden.
- The fighting engine only simulates while its section is visible; Canvas resolution is capped for predictable rendering cost.
- Decorative motion respects the prefers-reduced-motion setting.
- Semantic landmarks, keyboard-operable controls, visible focus states, screen-reader announcements, touch input, and responsive layouts are included.

Core Web Vitals are targets to measure after deployment, not reported measurements:
- LCP ≤ 2.5 s
- INP ≤ 200 ms
- CLS ≤ 0.1

Run Lighthouse on mobile and desktop after publishing, and inspect real-device results before treating these targets as achieved.

## Run locally

Open index.html in a modern browser. Everything on the page is client-side.

Run deterministic tests with Node.js:

    node --test tests/*.test.js

No build command is required.

## Deployment

This is a static GitHub Pages user site: [adam-xsi.github.io](https://adam-xsi.github.io/). In GitHub, open **Settings → Pages**, select **Deploy from a branch**, choose main, and select the repository root. No Cloudflare credentials, Vercel environment variables, or server-side API deployment are required.

The same static project can be hosted on any static web host.

## Public links

- GitHub profile: https://github.com/Adam-Xsi
- Process Simulator: https://github.com/Adam-Xsi/process-simulator
- X profile: https://x.com/AdamXMars
