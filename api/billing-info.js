import Stripe from "stripe";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: "2023-10-16",
});

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    if (!process.env.STRIPE_SECRET_KEY) {
      return res.status(500).json({ error: "Missing STRIPE_SECRET_KEY env." });
    }
    const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body;
    const email = body?.email || "";
    if (!email) {
      return res.status(400).json({ error: "Missing email." });
    }

    const customers = await stripe.customers.list({ email, limit: 1 });
    const customer = customers.data?.[0];
    if (!customer) {
      return res.status(404).json({ error: "Customer not found." });
    }

    const subs = await stripe.subscriptions.list({
      customer: customer.id,
      status: "all",
      limit: 1,
    });
    const subscription = subs.data?.[0] || null;
    const price = subscription?.items?.data?.[0]?.price || null;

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

    return res.status(200).json({
      customer: { id: customer.id, email: customer.email },
      subscription: subscription
        ? {
            id: subscription.id,
            status: subscription.status,
            cancel_at_period_end: subscription.cancel_at_period_end,
            current_period_end: subscription.current_period_end,
            price_id: subscription.items?.data?.[0]?.price?.id || null,
            interval: subscription.items?.data?.[0]?.price?.recurring?.interval || null,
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
    console.error("Billing info error:", err);
    return res.status(500).json({ error: "Unable to load billing info.", detail: err?.message || String(err) });
  }
}
