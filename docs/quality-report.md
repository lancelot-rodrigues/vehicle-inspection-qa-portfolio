# Quality evidence

## Scope

The portfolio edition preserves the client's static architecture and QA suite with fictional business data, original demo illustrations and inert external destinations. The production results below are a historical case study. Asset sizes and performance timings can differ between the two editions.

## Test strategy

| Layer                 | Checks                                                                                                                                                                                            |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Type, style and build | Astro and TypeScript diagnostics, ESLint, Prettier and static generation of eight pages and the custom 404.                                                                                       |
| Static output         | Indexable and noindex builds, robots, sitemap, canonical metadata, Open Graph, JSON-LD, allowed output files, header rules and absence of forms.                                                  |
| Browser regression    | Desktop Chromium, Firefox and WebKit, plus Chromium and WebKit mobile profiles. Covers navigation, native FAQ, service catalog, location galleries, contact URL attributes and viewport overflow. |
| Accessibility         | Axe-core checks on selected pages, keyboard interactions and scenarios without JavaScript. Physical-device testing for the client site was reported by the project owner.                         |
| Production acceptance | Public HTTP statuses, 301 redirects including path and query, HTTPS, security headers, local media, indexability and byte comparisons against the approved archive.                               |

## Clean portfolio run

Verified on Windows x64 on 30 November 2026 with Node.js 24.20.0, npm 11.19.0 and Playwright 1.65.1. Dependencies and browser binaries were installed in fresh directories. Type checks, lint, formatting, the static build and all five static-output tests passed.

| Playwright project | Passed |
| ------------------ | -----: |
| Chromium           |     38 |
| Firefox            |     38 |
| WebKit             |     38 |
| Mobile Chromium    |      3 |
| Mobile WebKit      |      3 |
| Total              |    120 |

The final run had zero failures, skipped tests or flaky results. The 120 include 27 axe-core scenarios covering nine routes on three desktop browser engines, each with desktop and mobile-menu checks. [Machine-readable run summary](quality-results.json)

## Production case study

The issue found in the initial audit was an injected analytics script blocked by the site's Content Security Policy. After the project owner confirmed analytics was disabled, public revalidation found the script absent, the CSP unchanged and all 51 publicly served files identical to the approved archive. A browser-style request also returned matching bytes for all nine HTML documents, including the HTTP 404 response.

Lighthouse 13.6.0 with headless Chrome 156. Each arrow compares one public measurement from the initial audit with one public revalidation measurement on 30 November 2026.

| Production route | Profile | Performance | Accessibility | Best practices |       SEO |      LCP (ms) |
| ---------------- | ------- | ----------: | ------------: | -------------: | --------: | ------------: |
| Home             | Desktop |   100 → 100 |     100 → 100 |       92 → 100 | 100 → 100 |     498 → 337 |
| Services         | Desktop |   100 → 100 |     100 → 100 |       92 → 100 | 100 → 100 |     448 → 248 |
| Home             | Mobile  |    99 → 100 |     100 → 100 |       92 → 100 | 100 → 100 | 1,820 → 1,514 |
| Services         | Mobile  |    99 → 100 |     100 → 100 |       92 → 100 | 100 → 100 |   1,564 → 870 |

The four revalidation runs passed the console and browser Issues audits. These scores describe lab sessions. They do not represent field data or a certification.

To repeat comparable lab checks locally, run `npm run build` followed by `npm run preview`. Open Home and Services in Chrome, use Lighthouse in Navigation mode for each page on mobile and desktop, and record the browser and Lighthouse versions. The demo uses noindex by default.
