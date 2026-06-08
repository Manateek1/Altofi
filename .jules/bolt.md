## 2024-05-22 - [Performance] Optimized CSV Export in App.jsx
**Learning:** Found an O(N*M) lookup nested in a `.filter()` combined with chained `.map()` and `.join()` array operations in the CSV export function. This can cause high intermediate memory allocations and slow CPU processing, particularly as the list grows.
**Action:** Replaced chained array methods with a single-pass `for` loop and direct string concatenation. Initialized a `Set` for `selectedIds` checks in `exportSelected` to transform O(N*M) lookups into O(1).
## 2024-05-23 - [Performance] Optimized Aggregations in Wealthmax.jsx
**Learning:** Found multiple chained `.reduce()` and `.filter()` iterations distributed across several `useMemo` hooks. This caused multiple passes over the same large arrays, increasing CPU and garbage collection overhead.
**Action:** Combined the multiple `useMemo` hooks into a single `useMemo` that uses a single-pass `for` loop with primitive scalar variables to accumulate values simultaneously.
## 2024-05-24 - [Performance] Optimized Concurrent API Requests in stocks.ts
**Learning:** Found an unbounded `Promise.all` calling external APIs based on a user-provided array. This can lead to socket exhaustion, memory spikes, and rate limiting issues when fetching many symbols.
**Action:** Replaced unbounded `Promise.all` with a worker pool pattern (concurrency limiter) to safely chunk network requests. Used `new Array(length)` to pre-allocate memory and a synchronized iterator index `let i = 0` to distribute work across concurrent async tasks without race conditions.
