import { createClient } from "@supabase/supabase-js";
import { beginRequest, sendError, safeCompare } from "../server/request.js";

const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

export default async function handler(req, res) {
  const ctx = beginRequest(req, res, "keep-supabase-awake");

  if (req.method !== "GET") {
    return sendError(res, ctx, 405, "METHOD_NOT_ALLOWED", "Method not allowed.");
  }

  const authHeader = req.headers.authorization || "";
  if (
    !process.env.CRON_SECRET ||
    !safeCompare(authHeader, `Bearer ${process.env.CRON_SECRET}`)
  ) {
    return sendError(res, ctx, 401, "UNAUTHORIZED", "Unauthorized.");
  }

  if (!supabaseUrl || !serviceRoleKey) {
    return sendError(
      res,
      ctx,
      500,
      "CONFIG_SUPABASE_MISSING",
      "Missing Supabase service credentials.",
    );
  }

  try {
    const supabase = createClient(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { error, data } = await supabase
      .from("rentmax_scenarios")
      .select("scenario_id")
      .limit(1);

    if (error) {
      return sendError(
        res,
        ctx,
        500,
        "SUPABASE_PING_FAILED",
        "Unable to ping Supabase.",
        error.message,
      );
    }

    ctx.log("info", "Supabase keep-awake ping succeeded", {
      rowsReturned: Array.isArray(data) ? data.length : 0,
    });
    return res.status(200).json({ ok: true });
  } catch (err) {
    return sendError(
      res,
      ctx,
      500,
      "SUPABASE_PING_FAILED",
      "Unable to ping Supabase.",
      err?.message || String(err),
    );
  }
}
