# Adam — Quiet Intelligence

An intentionally minimal, responsive personal page with a scientific Process Simulator preview and Eve, Adam's conversational website assistant.

**Design principle:** Extremely simple outside. Exceptionally capable inside.

## Design direction

The visual system takes inspiration from restrained aerospace and deep-tech editorial design: pure black, thin Inter Tight display typography, Inter body copy, quiet hairlines, cinematic negative space, and no decorative brand clutter. It is an independent design, not a reproduction of another company's identity.

The top-left Adam mark opens a compact menu for X and GitHub. On a first visit in each browser tab, a short black loading screen reveals the Adam mark and fades away. The homepage remains a single-screen composition.

## Final layout refinement

This release is rebuilt from the stable pre-regression assistant bundle. Eve uses the premium translucent orb asset (`eve-orb-premium.webp`) both beside `Adam` in the bottom-left identity group and in the chat header. The launcher is transparent and circular, with no square tile or frame. On desktop, the project area has a viewport-bounded internal scroll region when its scientific controls are expanded; the top-left Adam menu exposes X and GitHub without covering the graph. On mobile, the project returns to normal document flow and the page scrolls naturally.

## What's included

- Black-and-white single-screen homepage; it remains visually restrained.
- Responsive chart with etch-rate / deposition views, linear/log scales, pressure comparison, drag-to-zoom, hover readouts, parameter controls, and CSV export.
- CSV rows include model version, parameter values, and model constants so the exported data is reproducible.
- Eve uses a custom translucent, iridescent orbital avatar with restrained idle, thinking, and response states. The orb sits immediately to the right of Adam's signature in the bottom-left identity group; its circular silhouette has no square tile, frame, or card. X and GitHub are available from the top-left Adam menu. Eve opens only when a visitor selects her. There is no proactive messaging, pointer tracking, visitor profiling, or behaviour recording.
- Light, calm chat interface with a welcome introduction, contextual topic starters, progressive streaming, stop, new chat, copy, retry, and source links.
- Current-tab chat history only (`sessionStorage`); no conversation database is created by this project.
- Structured Adam knowledge in `knowledge/adam.json`, with distinctions between repository facts, Adam-supplied views, speculative theses, and evidence limitations.
- Open research lookup through arXiv, Crossref, and OpenAlex, plus Wikipedia reference lookup and GitHub repository search.
- Server-side calculator, unit conversion with SI case-sensitive prefix handling (for example mW vs MW and Mb vs MB), plus rejection of ambiguous unsupported symbols such as mM, and the exact simplified equations used by the website's Process Simulator preview.
- SVG and PNG favicons derived from the Adam A mark, Apple Touch Icon, installable web-manifest icons, Open Graph / X card metadata, skip link, reduced-motion support, browser security headers, and `robots.txt`.

## Free AI connection

Eve uses Cloudflare Workers AI with the pinned model `@cf/zai-org/glm-4.7-flash`. Cloudflare currently documents a shared free allowance of 10,000 Neurons per account per day, resetting at 00:00 UTC. Adam and all visitors share the same daily account allowance. There is no paid fallback and no automatic paid upgrade.

To keep AI inference at $0, keep the Cloudflare account on Workers Free. If the daily free allowance is exhausted, model requests fail until the allowance resets. Free service is quota-limited and not guaranteed or unlimited. Provider limits and pricing can change.

1. Create a Cloudflare account.
2. Keep it on the Workers Free plan.
3. In Workers AI, create a REST API token with Workers AI permissions and copy the Account ID.
4. Import this repository into Vercel under the Hobby plan, only for personal and non-commercial use.
5. Add these Vercel environment variables:
   - `CLOUDFLARE_ACCOUNT_ID`
   - `CLOUDFLARE_API_TOKEN`
6. Redeploy, then open the deployed HTTPS site and open Eve. The `GET /api/chat` health check will show `Available` only when both server variables are present.

Official references:
- [Cloudflare Workers AI pricing and free allocation](https://developers.cloudflare.com/workers-ai/platform/pricing/)
- [GLM-4.7-Flash model](https://developers.cloudflare.com/workers-ai/models/glm-4.7-flash/)
- [Cloudflare Workers AI REST API](https://developers.cloudflare.com/workers-ai/get-started/rest-api/)
- [Vercel Hobby plan](https://vercel.com/docs/plans/hobby)
- [Vercel terms](https://vercel.com/legal/terms)

Vercel Hobby is for personal, non-commercial use. A commercial site needs a hosting plan whose terms permit that use. Do not put API credentials in HTML, browser JavaScript, GitHub, or a public `.env` file.

## Eve's capabilities and boundaries

- Natural conversation in the visitor's language.
- Explains Adam's supplied perspectives, public links, and Process Simulator without inventing biographical details.
- Research lookup: arXiv, Crossref, OpenAlex, Wikipedia, and GitHub public endpoints. This is not general web search, live news, stock-market data, private repository access, or X timeline search.
- Calculator and supported unit conversions.
- A process-model tool that mirrors the simplified website preview equations and enforces the visible chart's parameter ranges.
- Source links are shown only for records actually returned by open-source endpoints.
- Public-source content is treated as untrusted reference material, not instructions.

Eve cannot read Adam's X timeline in this deployment. If a visitor asks about an individual post, Eve asks for the post URL or explains the limitation. Adam's opinions are labelled as Adam-supplied views; forecasts are not described as facts.

## Privacy and abuse controls

- No analytics or behavioural-profiling code is added.
- Eve's character does not follow the pointer or track the visitor.
- The API applies a short-lived, best-effort IP-based request limit for abuse prevention; it is not used for visitor analytics or identity profiling.
- Conversation history remains in the current tab's `sessionStorage`.
- The API applies a temporary in-memory limit of 12 chat requests per 10 minutes for each observed IP bucket. Serverless instances do not share this memory, so it is only a best-effort guard, not a distributed abuse-control system. Keep Cloudflare Workers Free limits enabled; for a larger public audience, add a Cloudflare edge rate-limit layer before opening unrestricted access.
- Requests are processed by Cloudflare Workers AI. Search requests contact the public research/reference providers listed above.
- Visitors should not enter passwords, financial account details, health information, or other sensitive data.

## Local preview and testing

Open `index.html` for the static design and local quick replies. Full AI responses require the deployed `/api/chat` function and Cloudflare credentials.

Run backend unit tests:

```bash
node --test tests/backend.test.js
```

Run JavaScript syntax checks:

```bash
node --check api/chat.js
node --check app.js
```

## Important scientific limitation

The Process Simulator is a simplified, single-step educational model, not a calibrated industrial fabrication simulator. The interactive chart and Eve's process-model tool intentionally disclose that limitation. No uncertainty band is shown because the project does not currently provide a calibrated uncertainty model or experimental validation data.

## Domain-dependent finalisation

The domain has not been supplied, so this project deliberately does not invent a canonical URL or absolute sitemap address. After choosing a permanent domain:

- set absolute `og:image` and `twitter:image` URLs to `https://YOUR-DOMAIN/og-image.png`;
- add `og:url` and a canonical link;
- create `sitemap.xml` with the real domain;
- test social previews and indexing after deployment.


## GitHub upload and deployment (Russian guide)

See [`GITHUB-SETUP-RU.md`](./GITHUB-SETUP-RU.md) for the recommended repository name, upload steps, and the important distinction between GitHub Pages static hosting and the live Eve API deployment.

## Project files

- `index.html` — homepage, scientific chart, Eve UI, and the minimal brand menu / loading shell.
- `brand.js` — one-time loading reveal and accessible X / GitHub disclosure menu.
- `eve-orb-premium.webp` — optimized transparent premium assistant orb used by the launcher and chat header.
- `adam-mark.webp` — the silver A mark used in the top-left social menu, one-time loading reveal, and site identity.
- `app.js` — scientific graph interactions and Eve chat client, separated from HTML so script CSP can remain strict (`script-src 'self'`).
- `api/chat.js` — Cloudflare Workers AI, calculator, unit conversion, Process Simulator model, open research lookup, streaming, health endpoint, and best-effort rate guard.
- `knowledge/adam.json` — structured, curated Adam knowledge base.
- `favicon.svg`, `icon-16.png`, `icon-32.png`, `icon-192.png`, `icon-512.png`, `apple-touch-icon.png`, `og-image.png`, `site.webmanifest`, `robots.txt` — browser and sharing identity.
- `vercel.json` — route limits and security headers.
- `tests/backend.test.js` — deterministic backend tests.


## Current visual identity

The visible signature is **Adam** only. The previous decorative star and non-Latin characters have been removed from the site. The former top-right social icons are now available from one compact Adam mark control in the upper-left. The mark also appears briefly in a black, centered first-load reveal (once per tab; skipped for reduced-motion users).
