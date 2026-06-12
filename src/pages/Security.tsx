import { Button } from '../components/Button'
import { Card } from '../components/Card'
import { FeatureGrid } from '../components/FeatureGrid'
import { LegalNotice } from '../components/LegalNotice'
import { PageHero } from '../components/PageHero'
import { Section } from '../components/Section'
import { brand } from '../data/site'
import { usePageMeta } from '../lib/meta'

const securityFeatures = [
  {
    title: 'Encryption',
    description: 'Production systems need encryption in transit, encryption at rest, key management, and access review.',
    icon: 'E',
  },
  {
    title: 'MFA',
    description: 'Multi-factor authentication, step-up checks, recovery flows, and device trust are prelaunch requirements.',
    icon: 'M',
  },
  {
    title: 'Fraud monitoring',
    description: 'Future monitoring needs risk signals, alerting, manual review, and operational response playbooks.',
    icon: 'F',
  },
  {
    title: 'Device and sessions',
    description: 'Device inventory, session revocation, new-device alerts, and anomaly checks are planned controls.',
    icon: 'D',
  },
  {
    title: 'Infrastructure',
    description: 'Secure cloud configuration, secrets management, CI/CD controls, logging, and monitoring must be implemented.',
    icon: 'I',
  },
  {
    title: 'Privacy-first data',
    description: 'Minimize sensitive data, document retention, restrict access, and avoid collecting what the product does not need.',
    icon: 'P',
  },
]

export function SecurityPage() {
  usePageMeta({
    title: 'AltoFi Security | Concept controls',
    description:
      'AltoFi security concepts for encryption, MFA, fraud monitoring, device controls, alerts, infrastructure, and privacy-first data.',
  })

  return (
    <>
      <PageHero
        eyebrow="Security"
        title="Trust controls are treated as launch prerequisites."
        description="This security page documents intended controls and explicitly notes that audits, bank review, and compliance validation are required before launch."
        badge="Controls require validation"
        proof={['Encryption', 'MFA', 'Fraud monitoring', 'Device controls']}
        actions={(
          <>
            <Button href="/legal/security-practices">Security Practices</Button>
            <Button href="/contact" variant="secondary">Report a Concern</Button>
          </>
        )}
        aside={(
          <Card dark elevated>
            <h3>Security contact</h3>
            <p>Report security concerns to {brand.securityEmail}. Production vulnerability disclosure, triage, and safe harbor terms are TODOs.</p>
          </Card>
        )}
      />
      <Section title="Planned control areas">
        <FeatureGrid features={securityFeatures} />
      </Section>
      <Section muted title="Prelaunch requirements">
        <div className="grid grid--3">
          <Card icon="A">
            <h3>Audits</h3>
            <p>Independent security review, penetration testing, and remediation tracking are required before handling sensitive data.</p>
          </Card>
          <Card icon="B">
            <h3>Bank review</h3>
            <p>Partner-bank security, compliance, risk, vendor, and operational reviews are required before any future regulated service could be evaluated for launch.</p>
          </Card>
          <Card icon="V">
            <h3>Compliance validation</h3>
            <p>Controls must be validated against BSA/AML, privacy, disputes, funds availability, and product-specific obligations.</p>
          </Card>
        </div>
      </Section>
      <Section compact>
        <LegalNotice security title="Security disclosure">
          Real controls, audits, bank review, and compliance validation are required before launch. This frontend does not process sensitive financial data.
        </LegalNotice>
      </Section>
    </>
  )
}
