import React, { useState } from "react";
import { requestJson, supportMessage } from "../utils/http.js";
import { API_BASE, LEGAL_EMAIL, PARTNERSHIPS_EMAIL, RoutedLink, SUPPORT_EMAIL } from "../app/appSupport.jsx";

function ContactPage({ onNavigate }) {
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactMessage, setContactMessage] = useState("");
  const [contactStatus, setContactStatus] = useState("idle");
  const [contactError, setContactError] = useState("");

  const handleContactSubmit = async () => {
    if (!contactName.trim() || !contactEmail.trim() || !contactMessage.trim()) {
      setContactError("Please complete all fields.");
      setContactStatus("error");
      return;
    }

    setContactStatus("sending");
    setContactError("");
    try {
      const endpoint = `${API_BASE}/api/contact`;
      await requestJson(
        endpoint,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: contactName.trim(),
            email: contactEmail.trim(),
            message: contactMessage.trim(),
          }),
        },
        { retries: 2 }
      );

      setContactStatus("sent");
      setContactName("");
      setContactEmail("");
      setContactMessage("");
    } catch (err) {
      setContactStatus("error");
      setContactError(supportMessage(err, "Message failed. Try again."));
    }
  };

  return (
    <div>
      <section className="homeHero">
        <div className="homeHeroContent">
          <div className="homeEyebrow">Contact</div>
          <h1 className="homeTitle">Let's build something together.</h1>
          <p className="homeSubtitle">
            Tell us what you need and we’ll route you to the right person on our team.
          </p>
        </div>
        <div className="contactTopicStack">
          <a className="contactTopicBox" href={`mailto:${SUPPORT_EMAIL}?subject=Support request`}>
            Support
          </a>
          <a className="contactTopicBox" href={`mailto:${PARTNERSHIPS_EMAIL}?subject=Partnership inquiry`}>
            Partnerships
          </a>
          <a className="contactTopicBox" href={`mailto:${LEGAL_EMAIL}?subject=Billing question`}>
            Billing
          </a>
          <a className="contactTopicBox" href={`mailto:${LEGAL_EMAIL}?subject=Legal or privacy request`}>
            Legal / Privacy
          </a>
        </div>
      </section>

      <section className="contactGrid">
        <article className="homeCard contactForm">
          <h3 className="homeCardTitle">Send a message</h3>
          <div className="contactField">
            <label className="label">Name</label>
            <input
              className="inputSm"
              type="text"
              placeholder="Your name"
              value={contactName}
              onChange={(e) => setContactName(e.target.value)}
            />
          </div>
          <div className="contactField">
            <label className="label">Email</label>
            <input
              className="inputSm"
              type="email"
              placeholder="you@company.com"
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
            />
          </div>
          <div className="contactField">
            <label className="label">Message</label>
            <textarea
              className="inputSm"
              rows={5}
              style={{ height: 120, resize: "vertical" }}
              placeholder="Tell us what you need."
              value={contactMessage}
              onChange={(e) => setContactMessage(e.target.value)}
            />
          </div>
          <button
            className="btn btnPrimary"
            type="button"
            disabled={contactStatus === "sending"}
            onClick={handleContactSubmit}
          >
            {contactStatus === "sending" ? "Sending..." : "Send message"}
          </button>
          <div className="legalMicrocopy">
            We use contact form details to respond to your request. See the{" "}
            <RoutedLink view="privacy-policy" onNavigate={onNavigate}>Privacy Policy</RoutedLink>.
          </div>
          {contactStatus === "sent" && (
            <div className="limitNote">Message sent. We’ll get back to you soon.</div>
          )}
          {contactStatus === "error" && (
            <div className="limitNote">{contactError || "Message failed. Try again."}</div>
          )}
        </article>
        <article className="homeCard contactInfoCard">
          <h3 className="homeCardTitle">Partnerships</h3>
          <p className="homeCardText">
            Interested in data partnerships or co-marketing? Let's build something aligned with your
            pipeline.
          </p>
          <div className="limitNote contactEmailNote">Email {PARTNERSHIPS_EMAIL} with a quick overview and timeline.</div>
        </article>
        <article className="homeCard contactInfoCard">
          <h3 className="homeCardTitle">Support</h3>
          <p className="homeCardText">Need help with product questions, app access, or report issues? Email the RentMax AI support inbox.</p>
          <div className="limitNote">Email {SUPPORT_EMAIL} for support.</div>
        </article>
        <article className="homeCard contactInfoCard">
          <h3 className="homeCardTitle">Legal and subscriptions</h3>
          <p className="homeCardText">For subscription, privacy, legal, or important account requests, use the priority contact inbox.</p>
          <div className="limitNote">Email {LEGAL_EMAIL} for legal, privacy, or subscription requests.</div>
        </article>
      </section>
    </div>
  );
}

export default ContactPage;
