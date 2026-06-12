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
        title="Premium financial technology, designed with restraint and trust."
        description="AltoFi is a frontend-only concept for secure personal and business financial experiences. It is not a bank and does not currently offer banking services."
        badge="Frontend concept · no money movement"
        proof={['Secure UX patterns', 'Legal placeholders', 'Mock dashboard data']}
        aside={<DashboardMockup />}
        actions={(
          <>
            <Button href="/waitlist">Join the Waitlist</Button>
            <Button href="/personal" variant="secondary">Explore Products</Button>
          </>
        )}
      />

      <Section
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
        muted
        title="Product previews"
        description="Personal, business, checking, savings, cards, and payments pages are designed as non-functional previews."
      >
        <div className="grid grid--3">
          {productCards.map((product) => (
            <ProductCard key={product.href} {...product} />
          ))}
        </div>
      </Section>

      <Section
        title="A dashboard that shows intent, not live activity."
        description="Balances, transactions, transfers, card spend, insights, and security alerts are mock values for interface review."
      >
        <DashboardMockup />
      </Section>

      <Section
        muted
        title="Personal, business, mobile, and security foundations."
        description="Core system pieces are reusable across product pages and ready for future backend integration."
      >
        <FeatureGrid features={experienceFeatures} columns={4} />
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
