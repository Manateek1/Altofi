import Stripe from "stripe";
import { createClient } from "@supabase/supabase-js";
import { beginRequest, parseRequestBody, sendError, sendSuccess, getSafeOrigin } from "./_lib/request.js";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: "2023-10-16",
});
const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

export default async function handler(req, res) {
  const ctx = beginRequest(req, res, "create-portal-session");

  if (req.method !== "POST") {
    return sendError(res, ctx, 405, "METHOD_NOT_ALLOWED", "Method not allowed.");
  }

  try {
    if (!process.env.STRIPE_SECRET_KEY) {
      return sendError(res, ctx, 500, "CONFIG_STRIPE_KEY_MISSING", "Missing STRIPE_SECRET_KEY env.");
    }
    if (!supabaseUrl || !serviceRoleKey) {
      return sendError(res, ctx, 500, "CONFIG_SUPABASE_MISSING", "Missing Supabase service credentials.");
    }

    const authHeader = req.headers.authorization || "";
    const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : "";
    if (!token) {
      return sendError(res, ctx, 401, "UNAUTHORIZED", "Missing auth token.");
    }
    const supabase = createClient(supabaseUrl, serviceRoleKey);
    const { data: authData, error: authError } = await supabase.auth.getUser(token);
    if (authError || !authData?.user) {
      return sendError(res, ctx, 401, "UNAUTHORIZED", "Invalid or expired session.");
    }

    const email = authData.user.email;
    if (!email) {
      return sendError(res, ctx, 400, "MISSING_EMAIL", "User email missing from session.");
    }

    const customers = await stripe.customers.list({ email, limit: 1 });
    const customer = customers.data?.[0];
    if (!customer) {
      return sendError(res, ctx, 404, "CUSTOMER_NOT_FOUND", "Customer not found.");
    }

    const origin = getSafeOrigin(req);
    if (!origin) {
      return sendError(res, ctx, 403, "FORBIDDEN", "Forbidden origin.");
      return sendError(res, ctx, 403, "FORBIDDEN", "Unauthorized origin.");
    }
    const session = await stripe.billingPortal.sessions.create({
      customer: customer.id,
      return_url: `${origin}/?account=1`,
    });

    return sendSuccess(res, ctx, { url: session.url });
  } catch (err) {
    return sendError(
      res,
      ctx,
      500,
      "PORTAL_SESSION_FAILED",
      "Unable to open billing portal.",
      err?.message || String(err)
    );
  }
}
