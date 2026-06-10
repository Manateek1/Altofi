import { createClient } from "@supabase/supabase-js";
import {
  beginRequest,
  getBearerToken,
  parseJsonObjectBody,
  requireAllowedOrigin,
  sendError,
  sendSuccess,
} from "../server/request.js";

const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

export default async function handler(req, res) {
  const ctx = beginRequest(req, res, "delete-account");

  if (req.method !== "POST") {
    return sendError(res, ctx, 405, "METHOD_NOT_ALLOWED", "Method not allowed.");
  }
  if (!requireAllowedOrigin(req, res, ctx)) {
    return undefined;
  }

  if (!supabaseUrl || !serviceRoleKey) {
    return sendError(res, ctx, 500, "CONFIG_SUPABASE_MISSING", "Missing Supabase service credentials.");
  }

  const token = getBearerToken(req);
  if (!token) {
    return sendError(res, ctx, 401, "UNAUTHORIZED", "Missing auth token.");
  }

  try {
    const supabase = createClient(supabaseUrl, serviceRoleKey);
    const { data: authData, error: authError } = await supabase.auth.getUser(token);
    if (authError || !authData?.user) {
      return sendError(res, ctx, 401, "UNAUTHORIZED", "Invalid or expired session.");
    }

    const body = parseJsonObjectBody(req);
    if (!body) {
      return sendError(res, ctx, 400, "INVALID_JSON", "Invalid JSON body.");
    }
    const requestedId = body?.userId;
    if (!requestedId || requestedId !== authData.user.id) {
      return sendError(res, ctx, 403, "FORBIDDEN", "Unauthorized request.");
    }

    if (typeof supabase.auth.admin.signOut === "function") {
      const { error: signOutError } = await supabase.auth.admin.signOut(token);
      if (signOutError) {
        ctx.log("warn", "Unable to revoke session before account deletion", {
          userId: authData.user.id,
          code: "SESSION_REVOKE_FAILED",
          detail: signOutError.message,
        });
      }
    }

    const { error: deleteError } = await supabase.auth.admin.deleteUser(authData.user.id);
    if (deleteError) {
      return sendError(res, ctx, 500, "DELETE_ACCOUNT_FAILED", "Delete failed.", deleteError.message);
    }

    return sendSuccess(res, ctx, { success: true });
  } catch (err) {
    return sendError(res, ctx, 500, "DELETE_ACCOUNT_FAILED", "Delete failed.", err?.message || String(err));
  }
}
