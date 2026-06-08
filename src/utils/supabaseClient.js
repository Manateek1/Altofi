import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = String(import.meta.env.VITE_SUPABASE_URL || "").trim().replace(/\/+$/, "");
const SUPABASE_ANON_KEY = String(import.meta.env.VITE_SUPABASE_ANON_KEY || "").trim();
const SUPABASE_AUTH_PATH = "/auth/v1";
const SUPABASE_AUTH_PROXY_PATH = "/api/supabase-auth";

function isValidSupabaseUrl(url) {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" && parsed.hostname.endsWith(".supabase.co");
  } catch {
    return false;
  }
}

export const supabaseConfigError = !SUPABASE_URL || !SUPABASE_ANON_KEY
  ? "Supabase is not configured. Set SUPABASE_URL and VITE_SUPABASE_ANON_KEY in Vercel, then redeploy."
  : !isValidSupabaseUrl(SUPABASE_URL)
    ? "Supabase URL is invalid. It must look like https://your-project.supabase.co."
    : "";

export function getSupabaseAuthErrorMessage(error) {
  const message = String(error?.message || "").trim();
  if (/failed to fetch|fetch failed|networkerror|load failed/i.test(message)) {
    return "Unable to reach auth. Try again, or disable browser content blockers for this site.";
  }
  return message || "Authentication failed. Try again.";
}

function getSupabaseOrigin() {
  try {
    return new URL(SUPABASE_URL).origin;
  } catch {
    return "";
  }
}

export function getSupabaseAuthProxyUrl(authUrl) {
  if (!authUrl || typeof window === "undefined") return authUrl;
  const hostname = window.location.hostname;
  if (hostname === "localhost" || hostname === "127.0.0.1" || hostname === "::1") {
    return authUrl;
  }
  try {
    const parsed = new URL(authUrl, window.location.origin);
    const supabaseOrigin = getSupabaseOrigin();
    if (parsed.origin !== supabaseOrigin || !parsed.pathname.startsWith(SUPABASE_AUTH_PATH)) {
      return authUrl;
    }
    const authSubpath = parsed.pathname.slice(SUPABASE_AUTH_PATH.length);
    return `${window.location.origin}${SUPABASE_AUTH_PROXY_PATH}${authSubpath}${parsed.search}`;
  } catch {
    return authUrl;
  }
}

function supabaseAuthFetch(input, init) {
  const url = typeof input === "string" || input instanceof URL ? String(input) : input?.url;
  const proxyUrl = getSupabaseAuthProxyUrl(url);
  if (proxyUrl === url) return fetch(input, init);
  if (typeof input === "string" || input instanceof URL) return fetch(proxyUrl, init);
  return fetch(new Request(proxyUrl, input), init);
}

export const supabase = !supabaseConfigError
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    global: {
      fetch: supabaseAuthFetch,
    },
  })
  : null;
