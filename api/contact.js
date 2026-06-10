import { Resend } from "resend";
import { beginRequest, parseJsonObjectBody, requireAllowedOrigin, sendError, sendSuccess } from "../server/request.js";

const resend = new Resend(process.env.RESEND_API_KEY);
const MAX_NAME_LENGTH = 120;
const MAX_EMAIL_LENGTH = 254;
const MAX_MESSAGE_LENGTH = 5000;

export default async function handler(req, res) {
  const ctx = beginRequest(req, res, "contact");

  if (req.method !== "POST") {
    return sendError(res, ctx, 405, "METHOD_NOT_ALLOWED", "Method not allowed.");
  }
  if (!requireAllowedOrigin(req, res, ctx)) {
    return undefined;
  }

  try {
    if (!process.env.RESEND_API_KEY) {
      return sendError(res, ctx, 500, "CONFIG_RESEND_KEY_MISSING", "Missing RESEND_API_KEY env.");
    }

    const body = parseJsonObjectBody(req);
    if (body == null) {
      return sendError(res, ctx, 400, "INVALID_JSON", "Invalid JSON body.");
    }

    const name = String(body?.name || "").trim();
    const email = String(body?.email || "").trim();
    const message = String(body?.message || "").trim();

    if (!name || !email || !message) {
      return sendError(res, ctx, 400, "MISSING_REQUIRED_FIELDS", "Missing required fields.");
    }
    if (
      name.length > MAX_NAME_LENGTH ||
      email.length > MAX_EMAIL_LENGTH ||
      message.length > MAX_MESSAGE_LENGTH
    ) {
      return sendError(res, ctx, 400, "FIELD_TOO_LONG", "One or more fields are too long.");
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
      error?.message || String(error),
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
      err?.message || String(err),
    );
  }
}
