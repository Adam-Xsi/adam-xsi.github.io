# XUANWU — Portfolio Product Foundation

**Status:** Product direction approved; implementation baseline  
**Date:** 2026-12-26  
**Primary repository:** https://github.com/Adam-Xsi/adam-xsi.github.io  
**Current public-site route:** https://adam-xsi.github.io/

## 1. Product intent

Build a personal digital home for **玄武** (GitHub: **Adam-Xsi**) that makes it easy to understand who the creator is, what they build, what they are exploring, and where to inspect the work.

The site is both:
- a professional portfolio and public identity;
- a living archive for projects, experiments, and browser-playable work.

The experience should feel distinctive without making visitors solve a puzzle to use it.

## 2. Audience and primary tasks

A first-time visitor should be able to:
1. identify the creator and the kind of work they do within a few seconds;
2. inspect a selected project and understand its purpose, contribution, technology, limitations, and evidence;
3. open source code on GitHub and a working demo where one exists;
4. learn about the creator and explore experiments or games;
5. find the public social profiles without hunting through the page.

## 3. Brand and content

**Display name:** 玄武  
**GitHub identity:** Adam-Xsi — https://github.com/Adam-Xsi  
**X:** https://x.com/AdamXMars  
**Telegram:** not supplied; omit until a public link is provided.  
**Public language:** English.

Approved short bio:

> I build digital products, experiment with technology and turn ideas into reality.

Do not invent credentials, employment history, client outcomes, metrics, project adoption, or skills that are not evidenced by a repository or explicitly supplied by the creator.

## 4. Design direction

**Modern minimalism with restrained futuristic details.** Graphite/near-black surfaces, white and silver typography, thin neutral borders, precise layout, subtle geometry, considered negative space, and a small number of functional animations.

Avoid:
- green Matrix/neon as the dominant identity;
- heavy effects that delay or obstruct content;
- full-screen intro sequences that block access;
- fake skill bars, unsupported statistics, and decorative UI that does nothing;
- animation that is required to understand the page.

The visual identity should feel calm, precise, engineered, and memorable.

## 5. Information architecture

1. **Home** — creator name, concise positioning, short bio, primary project CTA, GitHub link.
2. **Selected Work** — curated proof-rich project cards and focused project details.
3. **Experiments & Games** — playable experiments that run directly in the browser.
4. **About** — working principles, interests, and an honest description of the creator.
5. **Technology** — tools and technologies evidenced by real projects; no decorative proficiency meters.
6. **Console** — a safe local terminal-style interface with a documented command allowlist.
7. **Contact** — GitHub and X; add other channels only when supplied.

Keep the first release compact. Each major section must have a clear reason to exist.

## 6. Project presentation standard

A featured project should contain:
- title and one-sentence purpose;
- problem or question it addresses;
- what was built and the creator's actual contribution;
- selected technologies;
- current status;
- screenshots or a browser demo where useful;
- GitHub source link;
- known limitations or important assumptions.

Show the strongest available work first. Do not fill empty space with fictional projects. The current repository already contains a Process Simulator preview, an original browser fighting arena, and a local guide; preserve these capabilities during the redesign unless a later review finds a concrete defect.

## 7. Interactive console and guide

The console is an interface to the portfolio, not a remote operating-system shell.

Initial allowlisted commands:
- `help` — list commands;
- `about` — explain the creator profile;
- `projects` — list featured projects;
- `stack` — show verified technologies;
- `games` — open experiments and games;
- `contact` — show public contact links;
- `open github` and `open x` — open approved external profiles;
- `clear` — clear the visible console output.

Never execute arbitrary shell commands, JavaScript supplied by visitors, or server commands. A conversational guide may use prepared local responses. It must clearly disclose that it is not a live AI model unless a real model is deliberately integrated later.

## 8. Technical architecture

**Release 1: static-first HTML, CSS, and vanilla JavaScript.**

Why:
- the existing site already uses this architecture;
- it is well suited to GitHub Pages;
- it avoids a build pipeline and unnecessary runtime dependencies;
- there is no need for server-side state for the initial feature set.

Keep the existing modular scripts and deterministic tests. Introduce a single, clearly structured source of truth for profile and featured-project data as the information architecture is updated.

**Roles of connected tools**
- GitHub: canonical source, version history, pull requests, and quality checks.
- Replit: optional interactive prototyping or a convenient editing workspace; not a required hosting dependency.
- Context7: current documentation lookup when a framework, API, or library is actually introduced.
- Supabase: defer until the site needs authenticated users, persistent submissions, or shared dynamic data.
- Vercel: not required for this static release.

Do not add dependencies simply because they are available.

## 9. Hosting and cost policy

Use the existing public user-site repository and GitHub Pages as the first hosting target. GitHub documents Pages as static hosting and makes it available for public repositories on GitHub Free.

Use the default `github.io` address initially. A custom domain can be attached later; domain registration itself may have a separate purchase cost.

No paid deployment, paid AI API, Supabase project, analytics service, external font subscription, or paid hosting should be introduced without an explicit cost review and the creator's approval.

## 10. Quality gates

Before treating a release as ready:
- verify all internal and external links;
- test current Chrome, Firefox, Safari, and mobile layouts where available;
- test keyboard-only navigation and visible focus;
- respect `prefers-reduced-motion`;
- check semantic landmarks, labels, and screen-reader announcements;
- check contrast for text, controls, and focus indicators;
- run JavaScript syntax checks and unit tests;
- run a rendered browser review and Lighthouse audit;
- report actual measurements rather than claiming target scores without evidence.

Core Web Vitals targets are good thresholds at the 75th percentile, segmented by device:
- LCP: 2.5 seconds or less;
- INP: 200 milliseconds or less;
- CLS: 0.1 or less.

Accessibility target: WCAG 2.2 AA practices, with special attention to keyboard operability, focus visibility, contrast, and reduced motion.

## 11. Delivery sequence

### Phase 0 — Baseline audit
- preserve the current main branch and deployed experience;
- review existing page content, styles, scripts, tests, assets, and deployment configuration;
- establish a branch-based review workflow.

### Phase 1 — Identity and design system
- introduce the 玄武 identity and approved English bio;
- replace the dominant green/Matrix treatment with graphite, white, and silver;
- define tokens for color, typography, spacing, borders, focus, and motion;
- retain useful existing custom graphics only where they fit the new direction.

### Phase 2 — Portfolio information architecture
- reorganize navigation around Home, Work, Experiments, About, Technology, Console, and Contact;
- create consistent project cards and project-detail structure;
- preserve the Process Simulator and fighting arena.

### Phase 3 — Console and guide
- implement the allowlisted local command interface;
- align guide responses with verified site content;
- avoid implying that prepared responses are an LLM.

### Phase 4 — Verification and release
- run automated tests;
- inspect desktop and mobile rendering;
- run accessibility, SEO, broken-link, and performance checks;
- merge only after review and publish through GitHub Pages.

## 12. Definition of done

The first polished release is complete when:
- the site clearly represents 玄武 and the approved bio;
- navigation and all sections work on desktop and mobile;
- GitHub and X links are correct;
- project information is factual and each available demo/source link works;
- the Process Simulator and existing game still function;
- the console only accepts documented safe commands;
- keyboard, reduced-motion, and contrast checks pass;
- metadata, social previews, sitemap, robots, and favicon are consistent;
- CI passes and a public GitHub Pages URL is verified.
