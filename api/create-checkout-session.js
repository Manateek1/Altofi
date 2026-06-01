// /api/create-checkout-session.js
import Stripe from "stripe";
import { createClient } from "@supabase/supabase-js";
import { beginRequest, parseRequestBody, sendError, sendSuccess, getSafeOrigin } from "./_lib/request.js";
import { PLAN_IDS, getCheckoutPlanId, getPlanLabel, getStripePriceId } from "../src/config/pricing.js";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: "2023-10-16",
});
const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

export default async function handler(req, res) {
  const ctx = beginRequest(req, res, "create-checkout-session");

  if (req.method !== "POST") {
    return sendError(res, ctx, 405, "METHOD_NOT_ALLOWED", "Method not allowed.");
  }

  try {
    const body = parseRequestBody(req);
    if (body == null) {
      return sendError(res, ctx, 400, "INVALID_JSON", "Invalid JSON body.");
    }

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

    const email = authData.user.email || "";
    const userId = authData.user.id || "";

    const tier = getCheckoutPlanId(body?.tier, PLAN_IDS.PRO);

    const priceId = getStripePriceId(tier, process.env);
    if (!priceId) {
      return sendError(res, ctx, 500, "CONFIG_PRICE_ID_MISSING", `Missing Stripe price id for ${getPlanLabel(tier)}.`);
    }

    const origin = getSafeOrigin(req);
    if (!origin) {
      return sendError(res, ctx, 403, "FORBIDDEN", "Forbidden origin.");
      return sendError(res, ctx, 403, "FORBIDDEN", "Unauthorized origin.");
    }
    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      payment_method_types: ["card"],
      allow_promotion_codes: true,
      customer_email: email || undefined,
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      subscription_data: userId ? { metadata: { user_id: userId, plan: tier } } : undefined,
      success_url: `${origin}/?checkout=success&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/?checkout=canceled`,
    });

    return sendSuccess(res, ctx, { url: session.url });
  } catch (err) {
    return sendError(
      res,
      ctx,
      500,
      "CHECKOUT_SESSION_FAILED",
      "Unable to create checkout session.",
      err?.message || String(err)
    );
  }
}
