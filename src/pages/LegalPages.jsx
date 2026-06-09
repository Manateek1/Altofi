import React from "react";
import {
  CHANGELOG_RELEASES,
  CHANGELOG_UPDATED,
  LEGAL_EMAIL,
  LEGAL_UPDATED,
  RoutedLink,
  SUPPORT_EMAIL,
} from "../app/appSupport.jsx";

function AppFooter({ onNavigate }) {
  return (
    <footer className="appFooter">
      <div className="footerBrand">
        <div className="footerBrandName">RentMax AI</div>
        <div className="footerTagline">Rental underwriting, rent checks, cash-flow reporting, and saved deal analysis for small landlords.</div>
        <div className="footerCopy">&copy; 2026 RentMax AI. All rights reserved.</div>
      </div>
      <nav className="footerLinks" aria-label="Footer">
        <RoutedLink className="footerLink" view="home" onNavigate={onNavigate}>Home</RoutedLink>
        <RoutedLink className="footerLink" view="rentmax" onNavigate={onNavigate}>RentMax AI</RoutedLink>
        <RoutedLink className="footerLink" view="pricing" onNavigate={onNavigate}>Pricing</RoutedLink>
        <RoutedLink className="footerLink" view="contact" onNavigate={onNavigate}>Contact</RoutedLink>
        <RoutedLink className="footerLink" view="changelog" onNavigate={onNavigate}>Changelog</RoutedLink>
        <RoutedLink className="footerLink" view="terms-and-conditions" onNavigate={onNavigate}>Terms and Conditions</RoutedLink>
        <RoutedLink className="footerLink" view="privacy-policy" onNavigate={onNavigate}>Privacy Policy</RoutedLink>
        <RoutedLink className="footerLink" view="account" onNavigate={onNavigate}>Account</RoutedLink>
      </nav>
    </footer>
  );
}

function getLegalDocument(page) {
  const common = {
    updated: LEGAL_UPDATED,
    owner: "RentMax AI",
    legalEmail: LEGAL_EMAIL,
    supportEmail: SUPPORT_EMAIL,
  };
  if (page === "terms-and-conditions") {
    return {
      ...common,
      eyebrow: "Terms and Conditions",
      title: "Terms and Conditions",
      intro: "These Terms and Conditions govern access to RentMax AI, including account registration, subscription billing, rental underwriting tools, reports, AI-generated outputs, and related services.",
      sections: [
        {
          title: "Acceptance of Terms",
          paragraphs: [
            "By creating an account, purchasing a subscription, accessing RentMax AI, or using any RentMax feature, you agree to these Terms and Conditions and any additional terms presented with a feature, plan, checkout flow, or integration.",
            "If you purchase a subscription, you agree to these Terms and Conditions, including the billing, renewal, cancellation, access, and refund provisions below.",
          ],
        },
        {
          title: "Eligibility, Accounts, and Security",
          paragraphs: [
            "You must be at least 18 years old and able to form a binding contract to use RentMax AI. You are responsible for keeping your account credentials secure and for all activity that occurs under your account.",
            "You agree to provide accurate account, contact, billing, and profile information and to update it when it changes. RentMax may suspend or restrict access if account information is inaccurate, incomplete, unlawful, or creates a security, billing, fraud, or compliance risk.",
          ],
        },
        {
          title: "Subscriptions, Billing, Renewal, Cancellation, and Refunds",
          paragraphs: [
            "RentMax may offer free, paid, promotional, trial, discounted, enterprise, or other plans at its discretion. We reserve the right to change prices, plan names, features, limits, eligibility, availability, promotional codes, and subscription terms where permitted by law.",
            "Paid subscriptions renew automatically on the billing interval shown at checkout until canceled. You authorize RentMax and its payment processors to charge the payment method associated with your account for recurring subscription fees, applicable taxes, and other disclosed charges.",
            "You may cancel a paid subscription to stop the next renewal charge. Unless otherwise stated or required by law, cancellation does not refund amounts already paid and paid access continues through the end of the then-current billing period.",
            "Payments are not refundable unless required by law or expressly stated otherwise by RentMax in writing. If you believe a billing error occurred, contact contact@rentmaxai.com with your account email and relevant details.",
          ],
        },
        {
          title: "AI Outputs, Underwriting, and Professional Advice",
          paragraphs: [
            "RentMax may generate estimates, summaries, projections, recommendations, rent signals, underwriting analysis, and other AI-assisted outputs. These outputs are informational only and may be incomplete, inaccurate, outdated, or based on assumptions that do not match the property or market.",
            "RentMax is not financial, investment, tax, legal, lending, appraisal, brokerage, property management, real estate, insurance, or other professional advice. RentMax does not guarantee rental income, appreciation, profit, occupancy, cash flow, financing approval, investment success, tax treatment, or any other result.",
            "You are responsible for independently verifying property data, rent estimates, costs, taxes, insurance, other expenses, utilities, repairs, vacancy, property management fees, financing terms, loan assumptions, underwriting inputs, reports, and all other information before making decisions.",
            "You are solely responsible for purchase, sale, lease, financing, pricing, investment, and other property decisions. Consult qualified professionals before relying on analysis for legal, tax, accounting, lending, investment, insurance, appraisal, inspection, or real estate decisions.",
          ],
        },
        {
          title: "Acceptable Use and Prohibited Conduct",
          paragraphs: [
            "You may use RentMax only for lawful purposes and in accordance with these Terms. You may not misuse the platform, interfere with security, attempt to bypass usage limits, scrape or reverse engineer the service, upload malicious code, abuse support channels, impersonate others, or use RentMax to violate law or third-party rights.",
            "You may not use RentMax to make unlawful housing, lending, insurance, employment, credit, or eligibility decisions, or to discriminate against protected classes. You are responsible for complying with fair housing, consumer protection, privacy, advertising, and other applicable laws.",
          ],
        },
        {
          title: "User Content and Platform Rights",
          paragraphs: [
            "You retain ownership of property inputs, saved reports, uploaded files, notes, and other content you submit. You grant RentMax the rights needed to host, process, store, display, analyze, transmit, back up, secure, improve, and provide the service, including use with vendors and AI/model providers where needed for product features.",
            "RentMax and its licensors retain all rights in the platform, software, designs, workflows, trademarks, documentation, templates, analytics, and other service materials. Except as expressly allowed, you may not copy, modify, distribute, sell, lease, sublicense, or create derivative works from RentMax materials.",
          ],
        },
        {
          title: "Availability, Changes, Suspension, and Termination",
          paragraphs: [
            "RentMax may modify, limit, suspend, discontinue, or remove features, plans, integrations, data sources, outputs, or availability at any time where permitted by law. We do not guarantee uninterrupted, error-free, or permanent availability.",
            "RentMax may suspend or terminate accounts, restrict features, preserve records, or take other action where we believe it is reasonably necessary for security, fraud prevention, billing, legal compliance, platform integrity, user protection, or enforcement of these Terms.",
          ],
        },
        {
          title: "Disclaimers and Limitations of Liability",
          paragraphs: [
            "To the extent permitted by applicable law, RentMax is provided on an as-is and as-available basis without warranties of any kind, whether express, implied, statutory, or otherwise, including warranties of accuracy, merchantability, fitness for a particular purpose, title, non-infringement, availability, or reliability.",
            "To the extent permitted by applicable law, RentMax will not be liable for indirect, incidental, special, consequential, exemplary, punitive, or lost-profit damages, or for investment losses, property losses, lost data, lost opportunities, financing outcomes, rent decisions, or reliance on estimates or AI outputs.",
          ],
        },
        {
          title: "Governing Law and Contact",
          paragraphs: [
            "These Terms are governed by the laws of California, without regard to conflict-of-law rules, unless applicable law requires otherwise.",
            "Questions about these Terms and Conditions, subscriptions, billing, cancellation, refunds, or legal requests may be sent to contact@rentmaxai.com.",
          ],
        },
      ],
    };
  }
  if (page === "privacy-policy") {
    return {
      ...common,
      eyebrow: "Privacy Policy",
      title: "Privacy Policy",
      intro: "This Privacy Policy explains how RentMax AI may collect, use, disclose, retain, and protect information when people visit the site, create accounts, use underwriting tools, save reports, contact support, or purchase subscriptions.",
      sections: [
        {
          title: "Information RentMax Collects",
          paragraphs: [
            "RentMax may collect account information such as name, email address, authentication details, profile settings, account identifiers, subscription status, and security information. We may also collect contact form details and support communications.",
            "RentMax may collect subscription and billing-related information, including plan selection, billing status, renewal and cancellation information, payment processor identifiers, invoice information, and payment metadata. Full payment card details are handled by payment processors.",
            "RentMax may collect property search, saved property, saved report, underwriting, uploaded, inputted, prompt, output, notes, export, and AI-analysis data that users submit or generate through the service.",
            "RentMax may collect device, log, usage, analytics, diagnostic, security, fraud-prevention, cookie, and similar technology data, including pages viewed, feature activity, browser and device information, approximate location derived from technical signals, IP address, timestamps, and error events.",
          ],
        },
        {
          title: "Cookies and Similar Technologies",
          paragraphs: [
            "Strictly necessary cookies and browser storage may be required for login, authentication, security, payments, fraud prevention, settings, notices, and core app functionality. These are necessary to provide the service and cannot be disabled through RentMax without affecting the app.",
            "RentMax may use analytics, performance, personalization, advertising, or similar technologies where implemented and where permitted by law. Nonessential tracking should be described accurately in this Policy and offered with any legally required consent or opt-out rights.",
          ],
        },
        {
          title: "How RentMax May Use Information",
          paragraphs: [
            "RentMax may use information to operate the service, authenticate accounts, manage subscriptions, process billing, provide support, secure the platform, prevent fraud and abuse, enforce terms, troubleshoot issues, generate reports, power AI features, personalize workflows, improve products, measure usage, communicate with users, market RentMax, comply with law, and support business operations.",
            "RentMax may use property inputs, underwriting assumptions, uploaded data, prompts, and outputs to provide requested features, generate estimates and summaries, maintain saved reports, improve reliability, and work with vendors or AI/model providers that help operate the service.",
          ],
        },
        {
          title: "How RentMax May Share Information",
          paragraphs: [
            "RentMax may share information with vendors and service providers that support hosting, storage, authentication, security, payments, billing, analytics, support, email delivery, AI/model features, property data, error monitoring, product operations, and other business functions.",
            "RentMax may share information with payment processors, analytics providers where implemented, AI/model providers, hosting providers, legal and compliance advisors, auditors, law enforcement or government authorities where required or permitted, business transfer parties, and others with user direction or where permitted by law.",
            "RentMax reserves the right to use and share information where legally allowed, while preserving legally required rights, notices, opt-outs, deletion/export mechanisms, and consumer privacy protections.",
          ],
        },
        {
          title: "User Rights and California Privacy Rights",
          paragraphs: [
            "Depending on applicable law, users may have rights to request access, correction, deletion, export or portability of personal information, and to opt out of certain sale, sharing, targeted advertising, profiling, or marketing uses. Requests may be sent to contact@rentmaxai.com.",
            "California residents may have rights under California privacy laws, including rights to know, access, delete, correct, limit certain uses, and opt out of certain sale or sharing of personal information where those laws apply. RentMax will not discriminate against users for exercising legally required privacy rights.",
            "RentMax may need to verify a request, confirm authority, preserve information required for legal or security reasons, and deny or limit requests where permitted by law.",
          ],
        },
        {
          title: "Retention and Security",
          paragraphs: [
            "RentMax may retain information as long as reasonably necessary for service operation, business, legal, security, backup, audit, dispute, tax, accounting, product, fraud-prevention, and compliance purposes, unless deletion is required by law.",
            "RentMax uses reasonable administrative, technical, and organizational measures designed to protect information, but no online service, transmission, database, vendor, or AI system is 100% secure.",
          ],
        },
        {
          title: "Children, International Users, and Changes",
          paragraphs: [
            "RentMax is not intended for children or users under 18. Do not use RentMax or submit information if you are under 18.",
            "RentMax is operated from the United States. If you access the service from outside the United States, information may be processed in the United States or other jurisdictions where service providers operate.",
            "RentMax may update this Privacy Policy from time to time. The updated version will be posted with a revised effective or last updated date. Privacy questions and requests may be sent to contact@rentmaxai.com.",
          ],
        },
      ],
    };
  }
  const documents = {
    terms: {
      eyebrow: "Terms",
      title: "Terms of Service",
      intro: "These Terms are a founder-draft agreement for access to RentMax AI. The service is intended for adults using U.S. rental-property analysis tools.",
      sections: [
        {
          title: "Using RentMax AI",
          paragraphs: [
            "You must be at least 18 years old and able to form a binding agreement. You are responsible for the information you enter, the reports you create, and how you use those reports.",
            "RentMax AI may change, pause, or discontinue features as the product improves. We try to keep the service available, but we do not guarantee uninterrupted access.",
          ],
        },
        {
          title: "Accounts and acceptable use",
          paragraphs: [
            "Keep your sign-in information secure and notify us if you believe your account was accessed without permission.",
            "Do not misuse the service, attempt to bypass limits, scrape the product, upload harmful code, interfere with other users, or use RentMax AI for unlawful activity.",
          ],
        },
        {
          title: "Subscriptions and billing",
          paragraphs: [
            "Paid plans renew monthly unless canceled. You can cancel so the next payment does not go through, and you may continue using paid features until the end of the current paid period.",
            "Payments already made are not refundable except where required by law or expressly stated otherwise by RentMax.",
          ],
        },
        {
          title: "No professional advice",
          paragraphs: [
            "RentMax AI provides informational estimates and workflow tools. It is not legal, tax, accounting, lending, investment, appraisal, brokerage, or property-management advice.",
            "Before buying, selling, renting, financing, or changing rent for a property, verify assumptions with qualified professionals and primary source documents.",
          ],
        },
        {
          title: "Limitations",
          paragraphs: [
            "To the fullest extent allowed by law, RentMax AI is provided as-is and as-available. We are not liable for lost profits, lost data, property decisions, investment losses, or indirect damages caused by use of the service.",
            "These Terms are governed by California law, excluding conflict-of-law rules.",
          ],
        },
      ],
    },
    privacy: {
      eyebrow: "Privacy",
      title: "Privacy Policy",
      intro: "This Privacy Policy explains how RentMax AI collects and uses information for a U.S.-focused rental analysis service.",
      sections: [
        {
          title: "Information we collect",
          paragraphs: [
            "We collect account details such as email, name if provided, authentication data, subscription status, and settings. We also collect the property inputs, saved reports, tags, notes, and analysis data you choose to enter or save.",
            "When you contact us, we collect your name, email, and message. When you subscribe, Stripe handles payment details and shares billing status details needed to manage your plan.",
          ],
        },
        {
          title: "How we use information",
          paragraphs: [
            "We use information to provide the app, save and sync reports, manage accounts and subscriptions, respond to messages, prevent abuse, troubleshoot issues, and improve the product.",
            "RentMax AI may use property inputs with service providers to retrieve property signals, generate summaries, and return analysis outputs. Do not enter information you do not want processed for those product functions.",
          ],
        },
        {
          title: "Service providers",
          paragraphs: [
            "Current providers may include Supabase for authentication and saved data, Stripe for billing, Resend for contact email, Vercel for hosting and privacy-focused analytics, OpenAI for AI summaries, and property or market-data API providers for estimates.",
            "RentMax will provide legally required privacy notices, consent options, and opt-out mechanisms for any sale, sharing, targeted advertising, analytics, or personalization tools where applicable.",
          ],
        },
        {
          title: "U.S. privacy rights",
          paragraphs: [
            "Depending on your state, you may have rights to request access, deletion, correction, portability, or an opt-out from certain data uses. Contact us at contact@rentmaxai.com to make a request.",
            "We may need to verify your request before acting on it. We will not discriminate against you for exercising privacy rights required by applicable U.S. law.",
          ],
        },
        {
          title: "Security and retention",
          paragraphs: [
            "We use reasonable safeguards for a small SaaS product, but no online service is perfectly secure. Keep your password private and use a strong password.",
            "We keep information as long as needed to provide the service, comply with law, resolve disputes, and maintain business records. You can request account or data deletion at contact@rentmaxai.com.",
          ],
        },
      ],
    },
    cookies: {
      eyebrow: "Cookies",
      title: "Privacy Policy",
      intro: "RentMax AI uses small, practical browser storage for the app experience and privacy-focused analytics.",
      sections: [
        {
          title: "Essential storage",
          paragraphs: [
            "The app uses localStorage and sessionStorage for things like theme, unit settings, dismissed notices, guest state, saved searches, and draft workflow state.",
            "Supabase authentication may use browser storage to keep you signed in. These items are necessary for account and app functionality.",
          ],
        },
        {
          title: "Analytics",
          paragraphs: [
            "RentMax AI uses Vercel Web Analytics to understand aggregate page activity. Vercel states that Web Analytics is designed without third-party cookies and uses aggregated data.",
            "Optional analytics controls should be made available where required by law or product settings.",
          ],
        },
        {
          title: "Advertising trackers",
          paragraphs: [
            "RentMax AI does not currently use targeted advertising cookies or retargeting pixels.",
            "If targeted ads or similar tracking are added later, they should be connected to legally required consent or opt-out controls before launch.",
          ],
        },
      ],
    },
    "ai-disclaimer": {
      eyebrow: "Disclaimer",
      title: "AI and Financial Disclaimer",
      intro: "RentMax AI is a screening and reporting tool, not a replacement for professional judgment.",
      sections: [
        {
          title: "AI outputs",
          paragraphs: [
            "AI summaries can be incomplete, outdated, or wrong. They depend on user inputs, available data, and model behavior.",
            "Always verify rent, taxes, insurance, other expenses, financing terms, property facts, and local rules before relying on a report.",
          ],
        },
        {
          title: "No investment advice",
          paragraphs: [
            "RentMax AI does not recommend that you buy, sell, rent, finance, or hold any property. Reports are informational only.",
            "Talk with qualified professionals for legal, tax, accounting, appraisal, lending, inspection, brokerage, or investment advice.",
          ],
        },
      ],
    },
    "refund-policy": {
      eyebrow: "Billing",
      title: "Subscription Cancellation",
      intro: "This policy explains the founder-draft billing rule for RentMax AI subscriptions.",
      sections: [
        {
          title: "Cancel anytime",
          paragraphs: [
            "You can cancel a paid plan so the next payment does not go through. After cancellation, paid access continues through the end of the current billing period.",
            "Cancellation does not automatically delete your account or saved data. Contact contact@rentmaxai.com if you need help with account or data requests.",
          ],
        },
        {
          title: "No refunds for paid periods",
          paragraphs: [
            "Because RentMax AI is a SaaS product with immediate access to analysis features, payments already made are not refundable except where required by law.",
            "If you believe there was a billing mistake, contact contact@rentmaxai.com with your account email and a short description.",
          ],
        },
      ],
    },
  };
  return { ...common, ...(documents[page] || documents.terms) };
}

function LegalPage({ page, onNavigate }) {
  const doc = getLegalDocument(page);
  return (
    <div className="legalPage">
      <section className="legalHero">
        <div className="homeEyebrow">{doc.eyebrow}</div>
        <h1 className="homeTitle">{doc.title}</h1>
        <p className="homeSubtitle">{doc.intro}</p>
        <div className="legalFinePrint">Effective date: {doc.updated}. Last updated: {doc.updated}.</div>
      </section>
      {doc.sections.map((section) => (
        <section key={section.title} className="legalSection">
          <h3>{section.title}</h3>
          {section.paragraphs.map((paragraph) => (
            <p key={paragraph} className="legalFinePrint">{paragraph}</p>
          ))}
        </section>
      ))}
      <section className="legalSection">
        <h3>Contact</h3>
        <p className="legalFinePrint">
          Questions, privacy requests, billing questions, cancellation questions, and legal notices may be sent to{" "}
          <a className="inlineLegalLink" href={`mailto:${LEGAL_EMAIL}`}>{LEGAL_EMAIL}</a>.
        </p>
        <p className="legalFinePrint">
          Also review the{" "}
          {page === "privacy-policy" ? (
            <RoutedLink view="terms-and-conditions" onNavigate={onNavigate}>Terms and Conditions</RoutedLink>
          ) : (
            <RoutedLink view="privacy-policy" onNavigate={onNavigate}>Privacy Policy</RoutedLink>
          )}
          .
        </p>
      </section>
    </div>
  );
}

function ChangelogPage() {
  const currentRelease = CHANGELOG_RELEASES[0];

  return (
    <div className="legalPage changelogPage">
      <section className="legalHero">
        <div className="homeEyebrow">Changelog</div>
        <h1 className="homeTitle">Product updates</h1>
        <p className="homeSubtitle">
          Major RentMax AI updates, bug fixes, and technical improvements.
        </p>
        <div className="legalFinePrint">
          Current release: Version {currentRelease.version}. Last updated: {CHANGELOG_UPDATED}.
        </div>
      </section>

      <div className="changelogList">
        {CHANGELOG_RELEASES.map((release) => (
          <article key={release.version} className="legalSection changelogRelease">
            <div className="changelogReleaseHeader">
              <div>
                <div className="homeEyebrow">{release.date}</div>
                <h3>Version {release.version}</h3>
              </div>
              {release.badge && <span className="changelogBadge">{release.badge}</span>}
            </div>
            <h4 className="changelogTitle">{release.title}</h4>
            <p className="legalFinePrint">{release.summary}</p>
            <ul className="changelogItems">
              {release.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </div>
  );
}

export { AppFooter, ChangelogPage, LegalPage };
