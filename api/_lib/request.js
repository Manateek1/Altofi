const REQUEST_ID_HEADER = "x-request-id";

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

