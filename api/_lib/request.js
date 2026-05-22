import crypto from "node:crypto";

const REQUEST_ID_HEADER = "x-request-id";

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
    `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

  if (res?.setHeader) {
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

export function sendError(res, ctx, status, code, message, detail) {
  if (detail) {
    ctx.log(status >= 500 ? "error" : "warn", message, { status, code, detail });
  } else {
    ctx.log(status >= 500 ? "error" : "warn", message, { status, code });
  }
  return res.status(status).json({
    ok: false,
    error: message,
    code,
    requestId: ctx.requestId,
    ...(detail ? { detail } : {}),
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
  const defaultOrigin = "https://rentmaxai.vercel.app";

  if (!origin) return defaultOrigin;

  if (
    origin === "http://localhost:5173" ||
    origin === "http://localhost:4173" ||
    origin === defaultOrigin
  ) {
    return origin;
  }

  const vercelPreviewRegex = /^https:\/\/rentmaxai[a-zA-Z0-9-]+\.vercel\.app$/;
  if (vercelPreviewRegex.test(origin)) {
    return origin;
  }

  return defaultOrigin;
}
