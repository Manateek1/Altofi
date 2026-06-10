# WealthMax

WealthMax is a parked portfolio-tracking experiment that was split out of the active RentMax AI workflow.

This branch exists as a reference snapshot only. It is not the production app, not the development app, and should not be treated as an active deployment branch.

## Status

- `main` is the production branch for RentMax AI.
- `staging` is the active development branch for RentMax AI.
- `wealthmax` is an inactive side branch for the old WealthMax portfolio tracker idea.

## What WealthMax Was

WealthMax was intended to track a broader portfolio across asset classes, including:

- saved RentMax real estate reports
- manually entered holdings
- stocks
- crypto
- precious metals
- portfolio allocation and value charts

The idea may be useful later as its own standalone app, but it is no longer part of the active RentMax AI product.

## Why This Was Parked

Keeping WealthMax inside RentMax added extra app surface area and extra Vercel serverless functions that RentMax AI does not need right now. RentMax should stay focused on rental property analysis, saved reports, exports, auth, and billing.

## Future Direction

If WealthMax is revived later, it should likely become a separate app or a separate project with its own product scope, API routes, deployment, and README.

For now, use `main` and `staging` for real RentMax AI work.
