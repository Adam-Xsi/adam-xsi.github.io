# Portfolio Research Notes

Research synthesized on 2026-12-26. These notes record design principles for this project, not a ranking of creators.

## Professional portfolio patterns

- **Clarity before spectacle:** the first screen should quickly communicate identity, focus, and the next useful action.
- **Work as evidence:** strong portfolios explain the problem, the creator's contribution, the decisions, the technology, the working demo, and limitations.
- **Curated breadth:** feature a small set of genuinely useful projects rather than trying to display everything.
- **Distinctive but navigable:** memorable motion or visual systems can help, but visitors should never have to decode the interface to find projects or contact links.
- **Mobile and keyboard parity:** interactions should work without relying on hover or animation.

Reference examples and collections:
- [Rauno Freiberg portfolio reference](https://www.killerportfolio.com/by/rauno-freiberg) — understated visual system and work-first layout.
- [Rogier de Boevé portfolio reference](https://www.landing.love/sites/rogierdeboeve/) — a strong geometric focal point with restrained typography.
- [Ryo Irago on Awwwards](https://www.awwwards.com/sites/ryo-irago) — monochrome art direction and a memorable personal identity.
- [Developer portfolio examples, Hostinger (2026)](https://www.hostinger.com/tutorials/web-developer-portfolio/) — varied approaches; choose patterns that match the creator rather than copy a template.
- [Developer portfolios, Elementor (2026)](https://elementor.com/blog/best-web-developer-portfolio-examples/) — useful contrast between playful interactive experiences and clear project-first presentation.

## Technical and quality references

- [GitHub Pages overview](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages) — static hosting for HTML, CSS, and JavaScript, with user-site repositories named `<owner>.github.io`; public repositories are available on GitHub Free.
- [GitHub Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) — hosting constraints to keep in mind.
- [GitHub Pages custom domains](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/about-custom-domains-and-github-pages) — the `github.io` address can later be replaced with a custom domain.
- [web.dev Core Web Vitals](https://web.dev/articles/vitals) — current good thresholds: LCP ≤ 2.5s, INP ≤ 200ms, CLS ≤ 0.1 at the 75th percentile.
- [W3C WCAG 2.2](https://www.w3.org/WAI/standards-guidelines/wcag/) — accessibility criteria; keyboard navigation, visible focus, contrast, and motion sensitivity are essential considerations.
- [W3C Focus Appearance understanding](https://www.w3.org/WAI/WCAG22/Understanding/focus-appearance) — guidance for focus visibility.
- [Google Search Central: title links](https://developers.google.com/search/docs/appearance/title-link) — concise, descriptive page titles.
- [Next.js static exports](https://nextjs.org/docs/app/guides/static-exports) — useful if a future product grows beyond a static site, but not needed for the current release.

## Decisions for 玄武

1. Keep the current static-first architecture and GitHub Pages path.
2. Do not add a framework, database, remote AI, or paid deployment for the initial portfolio release.
3. Preserve the existing simulator, fighting arena, and local guide.
4. Replace the green Matrix identity with a graphite / white / silver design system.
5. Make the GitHub profile, selected projects, browser demos, and X profile easy to find.
6. Add a safe portfolio command console; do not expose arbitrary command execution.
7. Measure performance and accessibility after rendering and deployment; do not claim scores before testing.
