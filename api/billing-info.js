import Stripe from "stripe";
import { createClient } from "@supabase/supabase-js";
import { beginRequest, parseRequestBody, sendError, sendSuccess } from "./_lib/request.js";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: "2023-10-16",
});
const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

export default async function handler(req, res) {
  const ctx = beginRequest(req, res, "billing-info");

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

    const subs = await stripe.subscriptions.list({
      customer: customer.id,
      status: "all",
      limit: 1,
    });
    const subscription = subs.data?.[0] || null;
    const price = subscription?.items?.data?.[0]?.price || null;
    const priceId = subscription?.items?.data?.[0]?.price?.id || null;
    const priceMap = new Map([
      [process.env.PRICE_ID_PRO || process.env.PRICE_ID || "", "pro"],
      [process.env.PRICE_ID_PREMIER || "", "premier"],
      [process.env.PRICE_ID_ENTERPRISE || "", "enterprise"],
    ]);
    const derivedPlan = priceId ? priceMap.get(priceId) || null : null;

    let paymentMethod = null;
    const paymentMethodId =
      subscription?.default_payment_method ||
      customer.invoice_settings?.default_payment_method ||
      null;

    if (paymentMethodId) {
      const pm = await stripe.paymentMethods.retrieve(paymentMethodId);
      if (pm?.card) {
        paymentMethod = {
          brand: pm.card.brand,
          last4: pm.card.last4,
          exp_month: pm.card.exp_month,
          exp_year: pm.card.exp_year,
        };
      }
    }

    return sendSuccess(res, ctx, {
      customer: { id: customer.id, email: customer.email },
      subscription: subscription
        ? {
            id: subscription.id,
            status: subscription.status,
            cancel_at_period_end: subscription.cancel_at_period_end,
            current_period_end: subscription.current_period_end,
            price_id: priceId,
            interval: subscription.items?.data?.[0]?.price?.recurring?.interval || null,
            plan: derivedPlan,
            price: price
              ? {
                  unit_amount: price.unit_amount,
                  currency: price.currency,
                  interval: price.recurring?.interval || null,
                  interval_count: price.recurring?.interval_count || null,
                  nickname: price.nickname || null,
                }
              : null,
          }
        : null,
      paymentMethod,
    });
  } catch (err) {
    return sendError(
      res,
      ctx,
      500,
      "BILLING_INFO_FAILED",
      "Unable to load billing info.",
      err?.message || String(err)
    );
  }
}
