import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = String(import.meta.env.VITE_SUPABASE_URL || "").trim().replace(/\/+$/, "");
const SUPABASE_ANON_KEY = String(import.meta.env.VITE_SUPABASE_ANON_KEY || "").trim();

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
    return "Unable to reach Supabase auth. Check that SUPABASE_URL points to an active Supabase project, then redeploy.";
  }
  return message || "Authentication failed. Try again.";
}

export const supabase = !supabaseConfigError
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;
