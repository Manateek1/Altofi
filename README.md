# AltoFi Frontend Framework

Frontend-only React/Vite/TypeScript framework for AltoFi, a premium financial technology concept.

## Scope

AltoFi is a financial technology concept and is not currently a bank. Banking services are not currently offered. Future banking services, if launched, would be provided by licensed banking partners, subject to approval, eligibility, and final agreements.

This project does not move money, open accounts, collect sensitive financial information, hardcode secrets, or send form data externally.

## Structure

- `src/components`: reusable UI components, forms, notices, navigation, and dashboard preview.
- `src/pages`: route-level pages for home, products, security, pricing, company, legal, waitlist, and 404.
- `src/data`: data-driven navigation, footer, FAQs, legal placeholders, product copy, dashboard mock data, and launch TODOs.
- `src/lib`: route metadata helpers.
- `src/styles`: design-system tokens and global UI styles.
- `src/assets` and `public`: brand mark, favicon, and social preview image.

## Commands

The [GitHub Pages site](https://manateek1.github.io/Altofi/) deploys from `mainbank`.
The release workflow builds with the repository base path. Product pages and legal
articles have static entry files so shared links and refreshes work on Pages.
The build generates the sitemap and robots file using the Pages URL. For a
different host, set `SITE_URL` to the absolute site URL, including its base path.

```bash
npm install
npm run dev
npm run typecheck
npm run lint
npm run build
```

## Launch TODOs

- Licensed banking partner selection and final agreements.
- Legal, compliance, partner-bank, security, and risk review.
- Backend API, authentication, authorization, database, email, consent, analytics, monitoring, and audit logging.
- KYC/KYB, BSA/AML, sanctions, fraud operations, disputes, complaints, and record retention.
- Payment, ACH, wire, card issuing, mobile deposit, funds availability, and treasury integrations after approval.

## Browser tests

Run the routing and interaction tests with Chromium.

~~~bash
npx playwright install chromium --only-shell
npm run test:e2e
npm run test:pages
~~~

`test:pages` checks the production build under `/Altofi/` with SPA rewrites
disabled, including a nested legal article and the custom error document.
