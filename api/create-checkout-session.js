// /api/create-checkout-session.js
import Stripe from "stripe";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: "2023-10-16",
});

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body;
    const email = body?.email || "";
    const userId = body?.userId || "";
    if (!process.env.STRIPE_SECRET_KEY) {
      return res.status(500).json({ error: "Missing STRIPE_SECRET_KEY env." });
    }
    if (!process.env.PRICE_ID) {
      return res.status(500).json({ error: "Missing PRICE_ID env." });
    }
    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      payment_method_types: ["card"],
      customer_email: email || undefined,
      line_items: [
        {
          price: process.env.PRICE_ID, // your Price ID from Vercel env
          quantity: 1,
        },
      ],
      subscription_data: userId ? { metadata: { user_id: userId } } : undefined,
      success_url: `${req.headers.origin}/?paid=1`,
      cancel_url: `${req.headers.origin}/?canceled=1`,
    });

    return res.status(200).json({ url: session.url });
  } catch (err) {
    console.error("Stripe error:", err.message);
    return res.status(500).json({ error: err.message });
  }
}
