## 2023-11-20 - Missing Authentication on Billing Endpoints
**Vulnerability:** Found IDOR/Missing Authentication vulnerabilities on `api/billing-info.js`, `api/create-portal-session.js`, and `api/create-checkout-session.js`. They trusted `email` and `userId` directly from the request body without validation, allowing a malicious actor to manipulate or access billing sessions for other users.
**Learning:** API endpoints handling sensitive operations must authenticate the requester using `supabase.auth.getUser(token)` and rely on the verified identity rather than payload values.
**Prevention:** Always require and validate a Bearer token on backend API routes, and extract trusted data from the validated session rather than relying on client input.

## 2026-05-18 - Insecure Randomness for Share Tokens
**Vulnerability:** Found insecure `Math.random()` used for generating shareable link tokens in `src/App.jsx`.
**Learning:** `Math.random()` is not a cryptographically secure pseudo-random number generator (CSPRNG), making the tokens easily guessable. Attackers could guess the tokens to access unauthorized reports.
**Prevention:** Use `crypto.randomUUID()` or `crypto.getRandomValues()` for generating any tokens that grant access or need to be unguessable.
