import { Resend } from "resend";
import { beginRequest, parseRequestBody, sendError, sendSuccess } from "./_lib/request.js";

const resend = new Resend(process.env.RESEND_API_KEY);

export default async function handler(req, res) {
  const ctx = beginRequest(req, res, "contact");

  if (req.method !== "POST") {
    return sendError(res, ctx, 405, "METHOD_NOT_ALLOWED", "Method not allowed.");
  }

  try {
    if (!process.env.RESEND_API_KEY) {
      return sendError(res, ctx, 500, "CONFIG_RESEND_KEY_MISSING", "Missing RESEND_API_KEY env.");
    }

    const body = parseRequestBody(req);
    if (body == null) {
      return sendError(res, ctx, 400, "INVALID_JSON", "Invalid JSON body.");
    }

    const name = body?.name?.trim();
    const email = body?.email?.trim();
    const message = body?.message?.trim();

    if (!name || !email || !message) {
      return sendError(res, ctx, 400, "MISSING_REQUIRED_FIELDS", "Missing required fields.");
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return sendError(res, ctx, 400, "INVALID_EMAIL", "Invalid email format.");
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
      return sendError(
        res,
        ctx,
        500,
        "CONTACT_EMAIL_SEND_FAILED",
        "Email failed to send.",
        error?.message || String(error)
      );
    }

    return sendSuccess(res, ctx, {});
  } catch (err) {
    return sendError(
      res,
      ctx,
      500,
      "CONTACT_HANDLER_FAILED",
      "Email failed to send.",
      err?.message || String(err)
    );
  }
}
