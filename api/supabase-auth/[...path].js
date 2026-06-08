import { beginRequest, sendError } from "../_lib/request.js";

const HOP_BY_HOP_HEADERS = new Set([
  "connection",
  "content-encoding",
  "content-length",
  "host",
  "keep-alive",
  "proxy-authenticate",
  "proxy-authorization",
  "te",
  "trailer",
  "transfer-encoding",
  "upgrade",
]);

function getSupabaseUrl() {
  return String(process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || "")
    .trim()
    .replace(/\/+$/, "");
}

function getPath(req) {
  const value = req.query?.path;
  if (Array.isArray(value)) return value.join("/");
  return String(value || "");
}

function getSearch(req) {
  const url = new URL(req.url || "/", "https://rentmax.local");
  url.searchParams.delete("path");
  const search = url.searchParams.toString();
  return search ? `?${search}` : "";
}

function getForwardHeaders(req) {
  const headers = {};
  Object.entries(req.headers || {}).forEach(([key, value]) => {
    const lower = key.toLowerCase();
    if (HOP_BY_HOP_HEADERS.has(lower)) return;
    if (lower === "cookie") return;
    if (lower.startsWith("sec-")) return;
    if (Array.isArray(value)) headers[key] = value.join(", ");
    else if (value != null) headers[key] = String(value);
  });
  return headers;
}

function getBody(req) {
  if (req.method === "GET" || req.method === "HEAD") return undefined;
  if (req.body == null) return undefined;
  if (typeof req.body === "string" || Buffer.isBuffer(req.body)) return req.body;
  return JSON.stringify(req.body);
}

function copyResponseHeaders(upstream, res) {
  upstream.headers.forEach((value, key) => {
    const lower = key.toLowerCase();
    if (HOP_BY_HOP_HEADERS.has(lower)) return;
    res.setHeader(key, value);
  });
}

export default async function handler(req, res) {
  const ctx = beginRequest(req, res, "supabase-auth");

  if (req.method === "OPTIONS") {
    res.setHeader("Access-Control-Allow-Origin", req.headers.origin || "*");
    res.setHeader("Access-Control-Allow-Methods", "GET,HEAD,POST,PUT,PATCH,DELETE,OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", req.headers["access-control-request-headers"] || "authorization,apikey,content-type,x-client-info");
    return res.status(204).end();
  }

  const supabaseUrl = getSupabaseUrl();
  if (!supabaseUrl) {
    return sendError(res, ctx, 500, "CONFIG_SUPABASE_MISSING", "Missing SUPABASE_URL env.");
  }

  const path = getPath(req);
  if (!path || path.includes("..")) {
    return sendError(res, ctx, 400, "INVALID_AUTH_PATH", "Invalid Supabase auth path.");
  }

  const target = `${supabaseUrl}/auth/v1/${path}${getSearch(req)}`;

  try {
    const upstream = await fetch(target, {
      method: req.method,
      headers: getForwardHeaders(req),
      body: getBody(req),
      redirect: "manual",
    });

    copyResponseHeaders(upstream, res);
    const body = Buffer.from(await upstream.arrayBuffer());
    ctx.log(upstream.ok ? "info" : "warn", "Supabase auth proxy completed", {
      status: upstream.status,
      path,
    });
    return res.status(upstream.status).send(body);
  } catch (error) {
    return sendError(
      res,
      ctx,
      502,
      "SUPABASE_AUTH_PROXY_FAILED",
      "Unable to reach Supabase auth.",
      error?.message || String(error)
    );
  }
}
