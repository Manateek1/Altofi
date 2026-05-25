# RentMax AI

RentMax AI is a real estate rental analysis and underwriting tool built with React and Vite. It helps investors quickly evaluate property deals by generating key financial metrics, visualizations, and AI-powered summaries.

## Features

- **Property Underwriting**: Input property details, target rent, operating expenses (vacancy, management, taxes, insurance, HOA, maintenance), and financing terms (purchase price, down payment, interest rate, term, PMI).
- **Core Financial Metrics**: Automatically calculates critical real estate metrics:
  - Net Operating Income (NOI)
  - Cap Rate
  - Cash-on-Cash Return
  - Debt Service Coverage Ratio (DSCR)
  - Break-Even Rent
  - Monthly and Annual Cash Flow
- **AI Autofill & Insights**: Integrates with OpenAI and RapidAPI property data to autofill estimates (rent comps, property details) and generate AI summaries (strengths, risks, next steps).
- **Data Visualizations**: Uses Recharts to provide visual breakdowns:
  - Monthly income vs. costs
  - Cash flow projection over time
  - Equity and loan balance amortization
  - Expense mix breakdown
- **Portfolio & Exports**: Save reports, compare multiple properties side-by-side, and export analysis data to CSV or formatted PDF reports (Lender, Investor, or Internal templates).

## Tech Stack

- **Frontend**: React, Vite
- **Backend/Infrastructure**: Node.js (v22), Vercel Serverless Functions
- **Database / Auth**: Supabase
- **State Management**: Immer
- **Charts**: Recharts
- **API integrations**: OpenAI API, RapidAPI (Property Data), Stripe (Payments), Resend (Email)
- **Analytics & Performance**: Vercel Analytics, Vercel Speed Insights
- **Tooling**: ESLint, Playwright (e2e tests), Vitest (unit tests)
- **Package Manager**: pnpm

## Development Setup

The project mandates the use of `pnpm` for dependency management. Ensure `pnpm` is installed before proceeding.

### Install Dependencies

```bash
pnpm install
```

### Start Development Server

```bash
pnpm run dev
```
The server will run with the `--host 0.0.0.0` flag, exposing it on your local network.

### Build for Production

```bash
pnpm run build
```

### Testing

**Unit Tests (Vitest)**
```bash
pnpm run test:unit
```

**End-to-End Tests (Playwright)**
```bash
pnpm run test:e2e
```

### Linting
```bash
pnpm run lint
```
