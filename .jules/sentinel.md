## 2023-11-20 - Missing Authentication on Billing Endpoints
**Vulnerability:** Found IDOR/Missing Authentication vulnerabilities on `api/billing-info.js`, `api/create-portal-session.js`, and `api/create-checkout-session.js`. They trusted `email` and `userId` directly from the request body without validation, allowing a malicious actor to manipulate or access billing sessions for other users.
**Learning:** API endpoints handling sensitive operations must authenticate the requester using `supabase.auth.getUser(token)` and rely on the verified identity rather than payload values.
**Prevention:** Always require and validate a Bearer token on backend API routes, and extract trusted data from the validated session rather than relying on client input.

## 2026-05-18 - Insecure Randomness for Share Tokens
**Vulnerability:** Found insecure `Math.random()` used for generating shareable link tokens in `src/App.jsx`.
**Learning:** `Math.random()` is not a cryptographically secure pseudo-random number generator (CSPRNG), making the tokens easily guessable. Attackers could guess the tokens to access unauthorized reports.
**Prevention:** Use `crypto.randomUUID()` or `crypto.getRandomValues()` for generating any tokens that grant access or need to be unguessable.
## 2024-05-24 - [Open Redirect in Stripe Checkout]
**Vulnerability:** Open Redirect vulnerability present when setting the `return_url` and `success_url` / `cancel_url` for Stripe billing portals and checkout sessions based on an unvalidated `req.headers.origin`.
**Learning:** Blindly trusting `req.headers.origin` allows attackers to redirect users to malicious sites after successful or canceled payments. Vercel preview domains are also tricky to whitelist securely because `endsWith(".vercel.app")` is insufficient—an attacker can register a malicious Vercel project that matches the suffix.
**Prevention:** Always validate `req.headers.origin` against a hardcoded whitelist using strict equality for exact matches and strict Regex (e.g., `/^https:\/\/rentmaxai[a-zA-Z0-9-]+\.vercel\.app$/`) for dynamic preview domains. Use a helper function like `getSafeOrigin` centrally.
## 2026-05-29 - IP Spoofing in Rate Limiter
**Vulnerability:** Found an IP spoofing vulnerability in `api/estimates.js` where the rate limiter (`tooSoon(ip)`) extracted the client IP using `req.headers["x-forwarded-for"].split(",")[0]`. Since the leftmost IP in `x-forwarded-for` is easily controlled by the client, an attacker could spoof it to bypass the rate limiter completely.
**Learning:** Never trust the leftmost IP in `X-Forwarded-For` for security controls like rate limiting or IP-based blocking.
**Prevention:** Always prioritize `X-Real-IP` (which is typically set and enforced securely by modern reverse proxies like Vercel or Nginx). If falling back to `X-Forwarded-For`, use the rightmost IP (`.pop()`), which is appended by the nearest, trusted proxy.
## 2025-02-18 - Insecure Randomness in ID and Token Generation
**Vulnerability:** Widespread use of `Math.random().toString(36)` across frontend and backend codebase to generate request IDs, session IDs, timeline IDs, and share tokens.
**Learning:** `Math.random()` provides insufficient entropy and predictable sequence behavior. While some usages were lower risk, sharing tokens or predictable request IDs present security vulnerabilities and enable guessing attacks or correlation.
**Prevention:** Rely on standard secure CSPRNG sources: `window.crypto.randomUUID()` / `window.crypto.getRandomValues()` on the client, and `crypto.randomUUID()` in Node environments.
