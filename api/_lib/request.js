import crypto from "node:crypto";

const REQUEST_ID_HEADER = "x-request-id";
const SAFE_ORIGINS = new Set([
  "http://localhost:5173",
  "http://localhost:4173",
  "https://rentmaxai.com",
]);
const VERCEL_PREVIEW_ORIGIN_RE = /^https:\/\/rentmaxai[a-zA-Z0-9-]+\.vercel\.app$/;

function setApiSecurityHeaders(res) {
  if (!res?.setHeader) return;
  res.setHeader("Cache-Control", "no-store, max-age=0");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
}

/**
 * Perform a timing-safe comparison of two strings.
 * This helps prevent timing attacks that could reveal secrets.
 */
export function safeCompare(a, b) {
  if (typeof a !== "string" || typeof b !== "string") {
    return false;
  }
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);

  if (bufA.length !== bufB.length) {
    // Use timingSafeEqual on bufA itself to consume similar time,
    // though the length difference will still be visible.
    // This is generally acceptable as secret lengths are often public or easily guessed.
    crypto.timingSafeEqual(bufA, bufA);
    return false;
  }

  return crypto.timingSafeEqual(bufA, bufB);
}

export function beginRequest(req, res, endpoint) {
  const incoming =
    req?.headers?.[REQUEST_ID_HEADER] ||
    req?.headers?.["x-vercel-id"] ||
    req?.headers?.["x-amzn-trace-id"];
  const requestId =
    String(incoming || "").trim() ||
    `${Date.now().toString(36)}-${crypto.randomUUID().split("-")[0]}`;

  if (res?.setHeader) {
    setApiSecurityHeaders(res);
    res.setHeader(REQUEST_ID_HEADER, requestId);
  }

  const startedAt = Date.now();
  const log = (level, message, extra = {}) => {
    const durationMs = Date.now() - startedAt;
    const payload = { endpoint, requestId, durationMs, ...extra };
    if (level === "error") console.error(message, payload);
    else if (level === "warn") console.warn(message, payload);
    else console.log(message, payload);
  };

  return { endpoint, requestId, startedAt, log };
}

export function parseRequestBody(req) {
  if (!req || req.body == null) return {};
  if (typeof req.body === "string") {
    try {
      return JSON.parse(req.body);
    } catch {
      return null;
    }
  }
  return req.body;
}

export function parseJsonObjectBody(req) {
  const body = parseRequestBody(req);
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return null;
  }
  return body;
}

export function getBearerToken(req) {
  const authHeader = req?.headers?.authorization || "";
  if (typeof authHeader !== "string" || !authHeader.startsWith("Bearer ")) {
    return "";
  }
  return authHeader.slice(7).trim();
}

export function sendError(res, ctx, status, code, message, detail) {
  if (detail) {
    ctx.log(status >= 500 ? "error" : "warn", message, { status, code, detail });
  } else {
    ctx.log(status >= 500 ? "error" : "warn", message, { status, code });
  }
  const responseDetail = status < 500 && detail ? { detail } : {};
  return res.status(status).json({
    ok: false,
    error: message,
    code,
    requestId: ctx.requestId,
    ...responseDetail,
  });
}

export function sendSuccess(res, ctx, payload, status = 200) {
  ctx.log("info", "Request completed", { status });
  return res.status(status).json({
    ok: true,
    requestId: ctx.requestId,
    ...payload,
  });
}

/**
 * Validates and returns a safe origin for redirects based on a strict whitelist.
 * Helps prevent Open Redirect vulnerabilities.
 */
export function getSafeOrigin(req) {
  const origin = req?.headers?.origin || "";

  if (!origin) return null;

  if (SAFE_ORIGINS.has(origin)) {
    return origin;
  }

  if (VERCEL_PREVIEW_ORIGIN_RE.test(origin)) {
    return origin;
  }

  return null;
}

export function isAllowedOrigin(req) {
  const origin = req?.headers?.origin || "";
  if (!origin) return true;
  return Boolean(getSafeOrigin(req));
}

export function requireAllowedOrigin(req, res, ctx) {
  if (isAllowedOrigin(req)) return true;
  sendError(res, ctx, 403, "FORBIDDEN_ORIGIN", "Forbidden origin.");
  return false;
}
