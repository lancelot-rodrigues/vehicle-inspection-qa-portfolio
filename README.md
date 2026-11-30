# Vehicle Inspection Website | QA Automation Portfolio

[![Quality checks](https://github.com/lancelot-rodrigues/vehicle-inspection-qa-portfolio/actions/workflows/quality.yml/badge.svg?branch=main)](https://github.com/lancelot-rodrigues/vehicle-inspection-qa-portfolio/actions/workflows/quality.yml)

A static institutional website and its automated quality suite, adapted from a real project for a Brazilian vehicle inspection business. The client site helps visitors compare inspection services, find a location, check hours and choose the right contact channel.

**Production case study** · [Foco Vistoria Veicular](https://focovistoriaveicular.com.br/)

This portfolio edition runs with a fictional brand, illustrative unit data, original placeholder artwork and inert `.example` contact and payment links. It preserves the interaction and test architecture. The site UI is in Brazilian Portuguese.

## What to review

| Area          | What the project demonstrates                                                                                                                                                         |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Architecture  | Astro static output, strict TypeScript, Tailwind CSS, shared layouts and typed data. No database or client-side application scripts.                                                  |
| Features      | Eight pages, a custom 404, service catalog, native FAQ, two location galleries and branch-specific contact routing.                                                                   |
| QA automation | Playwright across Chromium, Firefox and WebKit, with mobile Chromium and WebKit device profiles. Node tests inspect independent static builds with indexability enabled and disabled. |
| Accessibility | Keyboard navigation, native disclosure elements, no-JavaScript scenarios, responsive checks and automated axe-core scans.                                                             |
| Security      | Static delivery, no forms or personal-data collection, a Content Security Policy that disallows script execution and Cloudflare Pages header rules.                                   |
| Technical SEO | Configurable canonical URLs and indexability, Open Graph, JSON-LD, robots.txt, sitemap and 404 handling.                                                                              |
| Delivery      | The client site uses Cloudflare Pages Direct Upload. Production acceptance included HTTPS, redirects, header checks and byte comparisons of deployed assets.                          |

Playwright covers navigation, local media, contact-link destinations, catalog and FAQ consistency, and layouts from 320 to 1536 pixels. Tests inspect contact-link attributes and use a stubbed destination to verify new-tab behavior. The suite runs against a locally built site.

## Run locally

Use Node.js **24.20.0** (see `.nvmrc`) and npm **11**. No environment variables or credentials are needed for the commands below.

```sh
npm ci
npm run dev
```

Open `http://localhost:4321/`. Stop the dev server before running Playwright. Its web-server configuration starts its own build preview on port 4321.

## Reproduce the quality checks

```sh
npm run check
npm run lint
npm run format:check
npm run build
npm run test:production
npx playwright install
npm test
```

On a supported Linux runner, use `npx playwright install --with-deps` for browser and system dependencies. Run `npm test -- --project=chromium` for a narrower smoke run. The default demo output uses `noindex`. Static tests use a reserved HTTPS origin to validate both indexing modes without affecting the client site.

## Quality evidence

The [quality report](docs/quality-report.md) separates results from the clean portfolio run and the production audits. It includes a Lighthouse comparison for Home and Services on desktop and mobile. Lighthouse and axe-core represent the tested conditions and complement manual accessibility verification.

The [GitHub Actions workflow](.github/workflows/quality.yml) runs on pushes to `main` and pull requests targeting it. The first hosted Ubuntu run passed all 120 Playwright tests and five static-output tests. [View the first hosted run](https://github.com/lancelot-rodrigues/vehicle-inspection-qa-portfolio/actions/runs/46525104912)

## Code and asset rights

The original client logo, photography, reference materials and operational records are excluded. The demo illustrations are specific to this portfolio edition. Bundled third-party notices for Inter, Montserrat and Bootstrap Icons are in [public/licenses](public/licenses/). A repository-wide license has not been granted.
