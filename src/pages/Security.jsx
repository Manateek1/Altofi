import SEO from '../components/SEO';
import Section, { SectionHeader } from '../components/Section';
import Button from '../components/Button';
import FeatureGrid from '../components/FeatureGrid';
import LegalNotice from '../components/LegalNotice';
import { securityFeatures } from '../data/features';

/**
 * Security page — highlights AltoFi's planned security measures
 *
 * TODO: Add actual security certifications/badges once obtained
 * TODO: Integrate real-time status page link once infrastructure is live
 * TODO: Add security whitepaper download
 */
export default function Security() {
  return (
    <div className="page page-security">
      <SEO
        title="AltoFi | Security"
        description="Learn how AltoFi plans to protect your money and data with industry-leading security practices including encryption, MFA, and real-time fraud monitoring."
      />

      {/* Dark Hero Header */}
      <div className="page-header page-header-dark">
        <div className="container">
          <span className="badge badge-dark" style={{ marginBottom: 'var(--space-4)', display: 'inline-block' }}>
            🔒 Security First
          </span>
          <h1>Your Security Is Our Priority</h1>
          <p className="section-subtitle">
            We're building AltoFi with security at the foundation — not as an afterthought.
            Every layer of our planned platform is designed to protect your money and your data.
          </p>
        </div>
      </div>

      {/* Security Features Grid */}
      <Section>
        <SectionHeader
          title="Built-In Protection"
          subtitle="Our planned security features are designed to give you peace of mind, from encryption to real-time monitoring."
        />
        <FeatureGrid features={securityFeatures} columns={3} />
      </Section>

      {/* Detailed Security Sections */}
      <Section variant="alt">
        <SectionHeader
          title="How We Plan to Protect You"
          subtitle="A closer look at the security measures we're building into every aspect of AltoFi."
        />
        <div className="feature-grid feature-grid-2">
          <div className="card">
            <div className="card-icon" aria-hidden="true">🔐</div>
            <h3 className="card-title">End-to-End Encryption</h3>
            <p className="card-description">
              All data will be encrypted using AES-256 at rest and TLS 1.3 in transit.
              Your sensitive information would never be stored in plain text, and all
              communications between your device and our servers will be fully encrypted.
            </p>
          </div>
          <div className="card">
            <div className="card-icon" aria-hidden="true">📱</div>
            <h3 className="card-title">Multi-Factor Authentication</h3>
            <p className="card-description">
              We plan to support multiple authentication methods including biometrics
              (Face ID, fingerprint), authenticator apps (TOTP), SMS verification,
              and hardware security keys (FIDO2/WebAuthn) for maximum account protection.
            </p>
          </div>
          <div className="card">
            <div className="card-icon" aria-hidden="true">🖥️</div>
            <h3 className="card-title">Device Management</h3>
            <p className="card-description">
              View and manage all devices connected to your account. Instantly remove
              unrecognized devices, receive alerts for new logins, and set trusted
              devices for faster, secure access.
            </p>
          </div>
          <div className="card">
            <div className="card-icon" aria-hidden="true">🕵️</div>
            <h3 className="card-title">Fraud Monitoring</h3>
            <p className="card-description">
              Our planned machine learning-powered fraud detection system would monitor
              transactions in real-time, flagging unusual patterns and blocking
              suspicious activity before it impacts your account.
            </p>
          </div>
          <div className="card">
            <div className="card-icon" aria-hidden="true">🔔</div>
            <h3 className="card-title">Real-Time Alerts</h3>
            <p className="card-description">
              Get instant push notifications for every transaction, login attempt,
              and account change. Customize your alert preferences so you're always
              in the loop on what matters most.
            </p>
          </div>
          <div className="card">
            <div className="card-icon" aria-hidden="true">🛡️</div>
            <h3 className="card-title">Secure Infrastructure</h3>
            <p className="card-description">
              We plan to host our platform on SOC 2 Type II compliant infrastructure with
              regular penetration testing, vulnerability scanning, and independent
              security audits to ensure the highest level of protection.
            </p>
          </div>
        </div>
      </Section>

      {/* Privacy-First Data Handling */}
      <Section>
        <SectionHeader
          title="Privacy-First Data Handling"
          subtitle="Your data belongs to you. We believe in transparency and minimal data collection."
        />
        <div className="feature-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
          <div className="card">
            <div className="card-icon" aria-hidden="true">📋</div>
            <h3 className="card-title">Minimal Collection</h3>
            <p className="card-description">
              We plan to collect only the data necessary to provide our services.
              No selling your data to third-party advertisers — ever.
            </p>
          </div>
          <div className="card">
            <div className="card-icon" aria-hidden="true">👁️</div>
            <h3 className="card-title">Transparency</h3>
            <p className="card-description">
              Clear, plain-language privacy policies. You'll always know what data
              we collect, why we collect it, and how it's used.
            </p>
          </div>
          <div className="card">
            <div className="card-icon" aria-hidden="true">🗑️</div>
            <h3 className="card-title">Data Control</h3>
            <p className="card-description">
              We plan to give you the ability to export or delete your data at any time.
              Your financial data, your rules.
            </p>
          </div>
        </div>
      </Section>

      {/* Responsible Disclosure */}
      <Section variant="alt">
        <SectionHeader
          title="Responsible Disclosure"
          subtitle="We value the security research community and welcome responsible disclosure of potential vulnerabilities."
        />
        <div className="card" style={{ maxWidth: '720px', margin: '0 auto', textAlign: 'center' }}>
          <p className="card-description" style={{ marginBottom: 'var(--space-6)', fontSize: 'var(--text-base)' }}>
            If you believe you've discovered a security vulnerability in AltoFi,
            please report it responsibly. We take all reports seriously and will
            work with you to understand and address the issue promptly.
          </p>
          <Button
            variant="primary"
            href="mailto:security@altofi.com"
            size="lg"
          >
            Contact Security Team
          </Button>
          <p style={{ marginTop: 'var(--space-4)', color: 'var(--color-text-secondary)', fontSize: 'var(--text-sm)' }}>
            Email: <a href="mailto:security@altofi.com">security@altofi.com</a>
          </p>
        </div>
      </Section>

      {/* Implementation Notice */}
      <Section size="sm">
        <div className="card" style={{ textAlign: 'center', background: 'var(--color-warning-light)', borderColor: 'var(--color-warning)' }}>
          <p style={{ fontWeight: 600, color: 'var(--color-warning)', marginBottom: 'var(--space-2)' }}>
            ⚠️ Pre-Launch Notice
          </p>
          <p className="card-description">
            The security features described on this page represent our planned implementation.
            Actual security measures must be fully implemented, tested, and audited before
            any financial services are offered. All security claims are subject to verification.
          </p>
        </div>
      </Section>

      {/* CTA */}
      <Section variant="primary">
        <div className="text-center">
          <h2 className="section-title" style={{ color: 'var(--color-text-inverse)' }}>
            Want to Learn More?
          </h2>
          <p className="section-subtitle" style={{ marginBottom: 'var(--space-8)' }}>
            Read our detailed security practices or join the waitlist to stay updated.
          </p>
          <div className="flex justify-center gap-4" style={{ flexWrap: 'wrap' }}>
            <Button to="/security-practices" variant="secondary" size="lg">
              Security Practices
            </Button>
            <Button to="/waitlist" variant="outline" size="lg" style={{ borderColor: '#fff', color: '#fff' }}>
              Join the Waitlist
            </Button>
          </div>
        </div>
      </Section>

      {/* Legal Notice */}
      <Section size="sm">
        <LegalNotice />
      </Section>
    </div>
  );
}
