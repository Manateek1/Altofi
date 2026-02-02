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

    const origin = req.headers.origin || "https://rentmaxai.vercel.app";
    const session = await stripe.billingPortal.sessions.create({
      customer: customer.id,
      return_url: `${origin}/?account=1`,
    });

    return res.status(200).json({ url: session.url });
  } catch (err) {
    console.error("Portal error:", err);
    return res.status(500).json({ error: "Unable to open billing portal.", detail: err?.message || String(err) });
  }
}
