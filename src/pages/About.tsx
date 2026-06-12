import { Card } from '../components/Card'
import { PageHero } from '../components/PageHero'
import { Section } from '../components/Section'
import { launchReadinessTodos } from '../data/site'
import { usePageMeta } from '../lib/meta'

export function AboutPage() {
  usePageMeta({
    title: 'About AltoFi | Financial technology concept',
    description: 'About the AltoFi fintech concept, principles, launch-readiness TODOs, and compliance posture.',
  })

  return (
    <>
      <PageHero
        eyebrow="About"
        title="A premium fintech concept with explicit launch guardrails."
        description="AltoFi is designed as a frontend framework first: clear UX, restrained copy, legal placeholders, and readiness TODOs before any regulated capability."
        badge="Frontend only"
      />
      <Section title="Operating principles">
        <div className="grid grid--3">
          <Card icon="T">
            <h3>Trust over urgency</h3>
            <p>Product language avoids bank, FDIC, and service claims until licensed partners and agreements exist.</p>
          </Card>
          <Card icon="R">
            <h3>Readable systems</h3>
            <p>Navigation, footer, products, FAQs, legal pages, and dashboard copy are data-driven for future review.</p>
          </Card>
          <Card icon="Q">
            <h3>Quality gates</h3>
            <p>Backend, auth, KYC, payments, monitoring, and compliance review are treated as launch blockers.</p>
          </Card>
        </div>
      </Section>
      <Section muted title="Launch-readiness TODOs">
        <Card>
          <ul className="feature-list">
            {launchReadinessTodos.map((todo) => (
              <li key={todo}>{todo}</li>
            ))}
          </ul>
        </Card>
      </Section>
    </>
  )
}
