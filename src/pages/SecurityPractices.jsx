import SEO from '../components/SEO';
import Section from '../components/Section';
import Button from '../components/Button';

/**
 * Security Practices page — detailed technical security documentation
 *
 * TODO: Link to actual SOC 2 report when available
 * TODO: Add security certifications badges
 * TODO: Add downloadable security whitepaper
 */
export default function SecurityPractices() {
  const practices = [
    {
      id: 'infrastructure',
      icon: '🏗️',
      title: 'Infrastructure Security',
      items: [
        'Cloud infrastructure hosted on SOC 2 Type II compliant platforms',
        'Network segmentation with strict firewall rules and intrusion detection',
        'Automated vulnerability scanning and patch management',
        'Geographic redundancy with failover for high availability',
        'DDoS protection and rate limiting on all public endpoints',
        'Infrastructure as Code (IaC) with version-controlled configurations',
        'Regular penetration testing by independent third-party firms',
      ],
    },
    {
      id: 'data-protection',
      icon: '🔐',
      title: 'Data Protection',
      items: [
        'AES-256 encryption for all data at rest',
        'TLS 1.3 for all data in transit with certificate pinning',
        'Hardware Security Modules (HSM) for cryptographic key management',
        'Tokenization of sensitive financial data (card numbers, account numbers)',
        'Secure data backups with encryption and geographic distribution',
        'Data loss prevention (DLP) policies to prevent unauthorized exfiltration',
        'Regular data classification reviews and retention policy enforcement',
      ],
    },
    {
      id: 'access-controls',
      icon: '🔑',
      title: 'Access Controls',
      items: [
        'Multi-factor authentication (MFA) required for all accounts',
        'Role-based access control (RBAC) with principle of least privilege',
        'Biometric authentication support (Face ID, fingerprint)',
        'Hardware security key support (FIDO2/WebAuthn)',
        'Session management with automatic timeouts and device tracking',
        'IP allowlisting and geofencing for administrative access',
        'Comprehensive audit logging of all access and administrative actions',
      ],
    },
    {
      id: 'incident-response',
      icon: '🚨',
      title: 'Incident Response',
      items: [
        'Documented incident response plan with defined severity levels',
        '24/7 security monitoring and alerting with on-call rotation',
        'Automated threat detection using machine learning models',
        'Defined escalation procedures and communication protocols',
        'Post-incident review process with root cause analysis',
        'Regular incident response drills and tabletop exercises',
        'Customer notification procedures compliant with regulatory requirements',
      ],
    },
    {
      id: 'compliance',
      icon: '📜',
      title: 'Compliance & Regulatory',
      items: [
        'SOC 2 Type II audit readiness for security, availability, and confidentiality',
        'PCI DSS compliance for payment card data handling',
        'Bank Secrecy Act (BSA) and Anti-Money Laundering (AML) procedures',
        'Know Your Customer (KYC) and Customer Due Diligence (CDD) processes',
        'Gramm-Leach-Bliley Act (GLBA) compliance for financial data protection',
        'State and federal regulatory compliance for money transmission',
        'Regular compliance audits and regulatory reporting',
      ],
    },
    {
      id: 'third-party',
      icon: '🤝',
      title: 'Third-Party Security',
      items: [
        'Vendor security assessment and due diligence before onboarding',
        'Contractual security requirements and data processing agreements',
        'Regular vendor security reviews and risk assessments',
        'Limited data sharing with third parties — only what is necessary',
        'API security with OAuth 2.0, rate limiting, and request signing',
        'Third-party dependency monitoring for known vulnerabilities',
        'Subprocessor transparency and notification of changes',
      ],
    },
    {
      id: 'employee-security',
      icon: '👥',
      title: 'Employee Security',
      items: [
        'Background checks for all employees with access to sensitive systems',
        'Mandatory security awareness training on a regular cadence',
        'Phishing simulation exercises to test and improve awareness',
        'Clean desk policy and physical security controls',
        'Endpoint protection on all company devices with remote wipe capability',
        'Separation of duties for critical operations',
        'Offboarding procedures to revoke access promptly upon departure',
      ],
    },
  ];

  return (
    <div className="page page-security-practices">
      <SEO
        title="AltoFi | Security Practices"
        description="Detailed technical overview of AltoFi's planned security practices including infrastructure, data protection, access controls, incident response, and compliance."
      />

      {/* Page Header */}
      <div className="page-header page-header-dark">
        <div className="container">
          <span className="badge badge-dark" style={{ marginBottom: 'var(--space-4)', display: 'inline-block' }}>
            🛡️ Detailed Practices
          </span>
          <h1>Security Practices</h1>
          <p className="section-subtitle">
            A comprehensive overview of the security practices and controls we are
            implementing to protect AltoFi and its users.
          </p>
        </div>
      </div>

      {/* Intro */}
      <Section>
        <div style={{ maxWidth: '800px', margin: '0 auto', textAlign: 'center' }}>
          <p style={{ fontSize: 'var(--text-lg)', color: 'var(--color-text-secondary)', lineHeight: 'var(--leading-relaxed)' }}>
            Security is foundational to everything we build at AltoFi. Below is a detailed
            overview of the security practices and controls we plan to implement across our
            platform. These practices are designed to meet or exceed industry standards for
            financial technology companies.
          </p>
        </div>
      </Section>

      {/* Practice Sections */}
      {practices.map((practice) => (
        <Section key={practice.id} id={practice.id} variant={practices.indexOf(practice) % 2 !== 0 ? 'alt' : 'default'}>
          <div style={{ maxWidth: '800px', margin: '0 auto' }}>
            <div className="flex items-center gap-4" style={{ marginBottom: 'var(--space-6)' }}>
              <span style={{ fontSize: 'var(--text-3xl)' }} aria-hidden="true">{practice.icon}</span>
              <h2 style={{ fontSize: 'var(--text-3xl)', fontWeight: 800 }}>{practice.title}</h2>
            </div>
            <ul style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
              {practice.items.map((item, i) => (
                <li
                  key={i}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 'var(--space-3)',
                    fontSize: 'var(--text-base)',
                    color: 'var(--color-text-secondary)',
                    lineHeight: 'var(--leading-relaxed)',
                  }}
                >
                  <span style={{ color: 'var(--color-success)', fontWeight: 700, flexShrink: 0, marginTop: '2px' }} aria-hidden="true">✓</span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </Section>
      ))}

      {/* Security Contact */}
      <Section variant="primary">
        <div className="text-center">
          <h2 className="section-title" style={{ color: 'var(--color-text-inverse)' }}>
            Questions About Our Security?
          </h2>
          <p className="section-subtitle" style={{ marginBottom: 'var(--space-8)' }}>
            Our security team is happy to discuss our practices in more detail. For
            vulnerability reports, please use our responsible disclosure process.
          </p>
          <div className="flex justify-center gap-4" style={{ flexWrap: 'wrap' }}>
            <Button variant="secondary" href="mailto:security@altofi.com" size="lg">
              Contact Security Team
            </Button>
            <Button to="/security" variant="outline" size="lg" style={{ borderColor: '#fff', color: '#fff' }}>
              Security Overview
            </Button>
          </div>
          <p style={{ marginTop: 'var(--space-4)', color: 'rgba(255,255,255,0.7)', fontSize: 'var(--text-sm)' }}>
            Email: <a href="mailto:security@altofi.com" style={{ color: '#fff' }}>security@altofi.com</a>
          </p>
        </div>
      </Section>
    </div>
  );
}
