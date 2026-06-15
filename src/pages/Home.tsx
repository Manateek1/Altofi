import { Badge } from '../components/Badge'
import { Button } from '../components/Button'
import { Card } from '../components/Card'
import { DashboardMockup } from '../components/DashboardMockup'
import { FAQ } from '../components/FAQ'
import { FeatureGrid } from '../components/FeatureGrid'
import { LegalNotice } from '../components/LegalNotice'
import { PageHero } from '../components/PageHero'
import { ProductCard } from '../components/ProductCard'
import { Section } from '../components/Section'
import { homeFAQs } from '../data/faqs'
import { productCards } from '../data/products'
import { usePageMeta } from '../lib/meta'

const trustCards = [
  {
    title: 'Security-first posture',
    description: 'MFA, device/session controls, infrastructure hardening, alerts, and fraud monitoring are planned launch requirements.',
    icon: 'S',
  },
  {
    title: 'Compliance-aware copy',
    description: 'Every regulated surface is marked as placeholder, preview, or subject to partner-bank and legal approval.',
    icon: 'C',
  },
  {
    title: 'Privacy-conscious UX',
    description: 'The current frontend avoids sensitive financial information and does not send form data externally.',
    icon: 'P',
  },
]

const experienceFeatures = [
  {
    title: 'Personal clarity',
    description: 'Checking, savings, card, budgeting, and insight concepts designed for quick daily decisions.',
    icon: 'P',
  },
  {
    title: 'Business control',
    description: 'Permissions, expense cards, invoicing, payments, cash management, and treasury planning previews.',
    icon: 'B',
  },
  {
    title: 'Mobile readiness',
    description: 'Responsive layouts, sticky navigation, focus states, and mobile menu patterns are built in.',
    icon: 'M',
  },
  {
    title: 'Security operations',
    description: 'Alerts, session controls, fraud signals, and security-contact paths are visible in the framework.',
    icon: 'O',
  },
]

const operatingMetrics = [
  {
    value: '0',
    label: 'live financial actions',
    detail: 'No account opening, payment, transfer, deposit, card, or money movement is enabled.',
  },
  {
    value: '6',
    label: 'product surfaces',
    detail: 'Personal, business, checking, savings, cards, and payments are previewed consistently.',
  },
  {
    value: '100%',
    label: 'mock data',
    detail: 'Balances, activity, alerts, pricing, APY, and operational states are static placeholders.',
  },
]

const workflowSteps = [
  {
    title: 'Orient fast',
    description: 'A customer sees cash, bills, alerts, and next steps before any action is presented.',
  },
  {
    title: 'Keep controls close',
    description: 'Security states, card controls, and approval concepts are visible in the same workspace.',
  },
  {
    title: 'Separate preview from launch',
    description: 'Every regulated capability is paired with the review, partner, and backend dependency it needs.',
  },
]

const readinessTracks = [
  {
    title: 'Product operations',
    items: ['Partner-bank program design', 'Funds availability rules', 'Support and complaint workflows'],
  },
  {
    title: 'Risk and compliance',
    items: ['KYC/KYB and sanctions screening', 'Fraud monitoring and disputes', 'Approved legal disclosures'],
  },
  {
    title: 'Platform engineering',
    items: ['Authentication and authorization', 'Ledger, audit logs, and monitoring', 'Secure API and data storage'],
  },
]

export function HomePage() {
  usePageMeta({
    title: 'AltoFi | Premium fintech concept',
    description:
      'AltoFi is a premium financial technology concept with secure personal and business product previews. Join the waitlist.',
  })

  return (
    <>
      <PageHero
        eyebrow="AltoFi"
        title="Finance interface concepts for clearer money operations."
        description="AltoFi previews personal and business money workflows without implying live banking services. The site keeps mock data, disabled actions, and compliance dependencies visible."
        badge="Frontend concept · no money movement"
        proof={['Disabled financial actions', 'Mock dashboard data', 'Compliance-aware copy']}
        aside={<DashboardMockup compact />}
        actions={(
          <>
            <Button href="/waitlist">Join the Waitlist</Button>
            <Button href="/personal" variant="secondary">Explore Products</Button>
          </>
        )}
      />

      <Section compact>
        <div className="metric-strip" aria-label="AltoFi concept proof points">
          {operatingMetrics.map((metric) => (
            <article className="metric-strip__item" key={metric.label}>
              <strong>{metric.value}</strong>
              <span>{metric.label}</span>
              <p>{metric.detail}</p>
            </article>
          ))}
        </div>
      </Section>

      <Section
        muted
        title="Product previews"
        description="Each product page explains the audience, expected outcomes, disabled workflows, and launch blockers."
      >
        <div className="grid grid--3">
          {productCards.map((product) => (
            <ProductCard key={product.href} {...product} />
          ))}
        </div>
      </Section>

      <Section
        title="The preview behaves like a command center."
        description="Balances, cash-flow, transfers, security alerts, and card controls sit in one interface, but every sensitive action stays disabled."
      >
        <div className="command-section">
          <DashboardMockup />
          <div className="workflow-stack">
            {workflowSteps.map((step, index) => (
              <article className="workflow-step" key={step.title}>
                <span>{String(index + 1).padStart(2, '0')}</span>
                <div>
                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </Section>

      <Section
        muted
        title="Built for trust before launch."
        description="The framework separates concept UI from regulated functionality, making the readiness gaps explicit."
      >
        <div className="grid grid--3">
          {trustCards.map((card) => (
            <Card key={card.title} icon={card.icon} dark={card.title === 'Security-first posture'}>
              <h3>{card.title}</h3>
              <p>{card.description}</p>
            </Card>
          ))}
        </div>
      </Section>

      <Section
        title="Personal, business, mobile, and security foundations."
        description="Core system pieces are reusable across product pages and ready for future backend integration."
      >
        <FeatureGrid features={experienceFeatures} columns={4} />
      </Section>

      <Section
        muted
        title="Launch readiness is part of the product."
        description="The site does not hide what still needs to be built, approved, and operated before any regulated launch."
      >
        <div className="grid grid--3">
          {readinessTracks.map((track) => (
            <Card key={track.title}>
              <h3>{track.title}</h3>
              <ul className="mini-list">
                {track.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </Card>
          ))}
        </div>
      </Section>

      <Section
        title="Pricing teaser"
        description="Pricing copy is intentionally conservative and marked as placeholder until partner, legal, and compliance reviews are complete."
      >
        <div className="grid grid--3">
          <Card>
            <Badge>Personal</Badge>
            <h3>$0 monthly fee placeholder</h3>
            <p>No-monthly-fee language is not final and must be validated before launch.</p>
          </Card>
          <Card>
            <Badge tone="blue">Business</Badge>
            <h3>Transparent plan placeholder</h3>
            <p>Business pricing, limits, and payment fees require final program economics.</p>
          </Card>
          <Card>
            <Badge tone="gold">Savings</Badge>
            <h3>APY pending</h3>
            <p>Yield language is not an offer and must be replaced with approved APY disclosures.</p>
          </Card>
        </div>
      </Section>

      <Section muted title="Common questions" centered>
        <FAQ items={homeFAQs} />
      </Section>

      <Section compact>
        <div className="grid grid--2">
          <Card dark elevated>
            <h2>Join the AltoFi waitlist.</h2>
            <p>Follow the concept as it moves toward legal, partner-bank, compliance, and engineering readiness.</p>
            <div className="cta-row">
              <Button href="/waitlist">Join the Waitlist</Button>
              <Button href="/dashboard-preview" variant="secondary">View Preview</Button>
            </div>
          </Card>
          <LegalNotice />
        </div>
      </Section>
    </>
  )
}
