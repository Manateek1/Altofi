import Stripe from "stripe";
import { beginRequest, parseRequestBody, sendError, sendSuccess } from "./_lib/request.js";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: "2023-10-16",
});

export default async function handler(req, res) {
  const ctx = beginRequest(req, res, "create-portal-session");

  if (req.method !== "POST") {
    return sendError(res, ctx, 405, "METHOD_NOT_ALLOWED", "Method not allowed.");
  }

  try {
    if (!process.env.STRIPE_SECRET_KEY) {
      return sendError(res, ctx, 500, "CONFIG_STRIPE_KEY_MISSING", "Missing STRIPE_SECRET_KEY env.");
    }
    const body = parseRequestBody(req);
    if (body == null) {
      return sendError(res, ctx, 400, "INVALID_JSON", "Invalid JSON body.");
    }
    const email = body?.email || "";
    if (!email) {
      return sendError(res, ctx, 400, "MISSING_EMAIL", "Missing email.");
    }

    const customers = await stripe.customers.list({ email, limit: 1 });
    const customer = customers.data?.[0];
    if (!customer) {
      return sendError(res, ctx, 404, "CUSTOMER_NOT_FOUND", "Customer not found.");
    }

    const origin = req.headers.origin || "https://rentmaxai.vercel.app";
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
