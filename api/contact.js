import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body;
    const name = body?.name?.trim();
    const email = body?.email?.trim();
    const message = body?.message?.trim();

    if (!name || !email || !message) {
      return res.status(400).json({ error: "Missing required fields." });
    }

    const fromAddress = process.env.CONTACT_FROM || "support@rentmaxai.com";
    const toAddress = process.env.CONTACT_TO || "dillon.nagar@gmail.com";

    const { error } = await resend.emails.send({
      from: fromAddress,
      to: [toAddress],
      subject: "RentMax AI Contact",
      replyTo: email,
      text: `New contact form message\n\nName: ${name}\nEmail: ${email}\n\nMessage:\n${message}\n`,
    });

    if (error) {
      console.error("Resend error:", error);
      return res.status(500).json({
        error: "Email failed to send.",
        detail: error?.message || String(error),
      });
    }

    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error("Contact API error:", err);
    return res.status(500).json({
      error: "Email failed to send.",
      detail: err?.message || String(err),
    });
  }
}
