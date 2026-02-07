// /api/create-checkout-session.js
import Stripe from "stripe";
import { beginRequest, parseRequestBody, sendError, sendSuccess } from "./_lib/request.js";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: "2023-10-16",
});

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
    const email = body?.email || "";
    const userId = body?.userId || "";
    const tierRaw = String(body?.tier || "pro").toLowerCase();
    const tier = ["pro", "premier", "enterprise"].includes(tierRaw) ? tierRaw : "pro";
    if (!process.env.STRIPE_SECRET_KEY) {
      return sendError(res, ctx, 500, "CONFIG_STRIPE_KEY_MISSING", "Missing STRIPE_SECRET_KEY env.");
    }
    const priceMap = {
      pro: process.env.PRICE_ID_PRO || process.env.PRICE_ID || "",
      premier: process.env.PRICE_ID_PREMIER || "",
      enterprise: process.env.PRICE_ID_ENTERPRISE || "",
    };
    const priceId = priceMap[tier];
    if (!priceId) {
      return sendError(res, ctx, 500, "CONFIG_PRICE_ID_MISSING", `Missing price id for ${tier}.`);
    }

    const origin = req.headers.origin || "https://rentmaxai.vercel.app";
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
      success_url: `${origin}/?paid=1&tier=${tier}`,
      cancel_url: `${origin}/?canceled=1`,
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
