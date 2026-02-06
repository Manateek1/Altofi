const RETRYABLE_STATUSES = new Set([429, 500, 502, 503, 504]);
const REQUEST_CACHE = new Map();

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function parseRetryAfterMs(response) {
  const raw = response?.headers?.get?.("retry-after");
  if (!raw) return null;
  const asNumber = Number(raw);
  if (Number.isFinite(asNumber)) return Math.max(0, asNumber * 1000);
  const asDate = Date.parse(raw);
  if (Number.isNaN(asDate)) return null;
  return Math.max(0, asDate - Date.now());
}

function makeRequestId(prefix = "rm") {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function shouldRetryResponse(response, attempt, retries) {
  if (attempt >= retries) return false;
  return RETRYABLE_STATUSES.has(response.status);
}

function shouldRetryError(error, attempt, retries) {
  if (attempt >= retries) return false;
  return error?.name !== "AbortError";
}

function computeBackoffMs(attempt, response, baseDelayMs, maxDelayMs) {
  const retryAfter = parseRetryAfterMs(response);
  if (Number.isFinite(retryAfter) && retryAfter >= 0) {
    return Math.min(maxDelayMs, retryAfter);
  }
  const exp = baseDelayMs * Math.pow(2, attempt);
  const jitter = Math.floor(Math.random() * 120);
  return Math.min(maxDelayMs, exp + jitter);
}

async function readJsonSafe(response) {
  try {
    return await response.json();
  } catch {
    return null;
  }
}

export class ApiRequestError extends Error {
  constructor(message, opts = {}) {
    super(message);
    this.name = "ApiRequestError";
    this.code = opts.code || "UNKNOWN_ERROR";
    this.requestId = opts.requestId || "";
    this.status = opts.status || 0;
    this.detail = opts.detail || "";
    this.retryAfterMs = opts.retryAfterMs || 0;
  }
}

export async function fetchWithBackoff(url, options = {}, config = {}) {
  const retries = Number.isFinite(config.retries) ? config.retries : 2;
  const baseDelayMs = Number.isFinite(config.baseDelayMs) ? config.baseDelayMs : 350;
  const maxDelayMs = Number.isFinite(config.maxDelayMs) ? config.maxDelayMs : 3500;

  const baseHeaders = new Headers(options.headers || {});
  if (!baseHeaders.has("x-request-id")) {
    baseHeaders.set("x-request-id", makeRequestId("rmc"));
  }

  let lastError = null;
  for (let attempt = 0; attempt <= retries; attempt += 1) {
    try {
      const response = await fetch(url, {
        ...options,
        headers: baseHeaders,
      });

      if (!shouldRetryResponse(response, attempt, retries)) {
        return response;
      }
      const waitMs = computeBackoffMs(attempt, response, baseDelayMs, maxDelayMs);
      await sleep(waitMs);
    } catch (error) {
      lastError = error;
      if (!shouldRetryError(error, attempt, retries)) {
        throw error;
      }
      const waitMs = computeBackoffMs(attempt, null, baseDelayMs, maxDelayMs);
      await sleep(waitMs);
    }
  }
  if (lastError) throw lastError;
  throw new Error("Request failed.");
}

function getCacheKey(url, options, config) {
  if (config.cacheKey) return String(config.cacheKey);
  if (!config.cache) return null;
  const method = String(options?.method || "GET").toUpperCase();
  if (method !== "GET") return null;
  return `${method}:${url}`;
}

export async function requestJson(url, options = {}, config = {}) {
  const cacheKey = getCacheKey(url, options, config);
  const ttlMs = Number.isFinite(config.cacheTtlMs) ? config.cacheTtlMs : 30000;
  if (cacheKey) {
    const cached = REQUEST_CACHE.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) {
      return cached.value;
    }
    if (cached) REQUEST_CACHE.delete(cacheKey);
  }

  const response = await fetchWithBackoff(url, options, config);
  const data = await readJsonSafe(response);
  const responseRequestId = response.headers?.get?.("x-request-id") || "";
  const requestId = data?.requestId || responseRequestId || "";

  if (!response.ok || data?.ok === false || data?.error) {
    const message = data?.error || `Request failed with status ${response.status}.`;
    throw new ApiRequestError(message, {
      code: data?.code || "REQUEST_FAILED",
      requestId,
      status: response.status,
      detail: data?.detail || "",
      retryAfterMs: parseRetryAfterMs(response) || 0,
    });
  }

  const result = { data: data || {}, response, requestId };
  if (cacheKey) {
    REQUEST_CACHE.set(cacheKey, { value: result, expiresAt: Date.now() + ttlMs });
  }
  return result;
}

export function supportMessage(error, fallback = "Request failed.") {
  if (error instanceof ApiRequestError) {
    const retrySeconds = error.retryAfterMs ? Math.ceil(error.retryAfterMs / 1000) : null;
    const rateLimitNote = error.status === 429
      ? `Rate limit exceeded. ${retrySeconds ? `Try again in ${retrySeconds}s.` : "Please wait a moment and try again."}`
      : "";
    const bits = [error.message || fallback];
    if (rateLimitNote && !bits[0]?.toLowerCase?.().includes("rate")) {
      bits[0] = rateLimitNote;
    }
    const meta = [];
    if (error.code) meta.push(`code: ${error.code}`);
    if (error.requestId) meta.push(`request: ${error.requestId}`);
    if (meta.length) bits.push(`(${meta.join(", ")})`);
    return bits.join(" ");
  }
  if (error?.message) return error.message;
  return fallback;
}

export async function requestWithFallback(paths, options = {}, config = {}) {
  let lastError = null;
  for (const path of paths) {
    try {
      return await requestJson(path, options, config);
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError || new Error("Request failed.");
}
