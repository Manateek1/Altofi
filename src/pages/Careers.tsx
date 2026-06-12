import { Button } from '../components/Button'
import { Card } from '../components/Card'
import { PageHero } from '../components/PageHero'
import { Section } from '../components/Section'
import { usePageMeta } from '../lib/meta'

export function CareersPage() {
  usePageMeta({
    title: 'Careers at AltoFi | Early-stage placeholder',
    description: 'Early-stage careers placeholder for AltoFi.',
  })

  return (
    <>
      <PageHero
        eyebrow="Careers"
        title="Early-stage team placeholder."
        description="AltoFi is not currently listing roles. This page is prepared for future design, engineering, compliance, risk, operations, and support hiring."
        badge="No open roles"
        actions={<Button href="/contact" variant="secondary">Contact</Button>}
      />
      <Section title="Future teams">
        <div className="grid grid--3">
          {['Product and design', 'Engineering and security', 'Compliance and operations'].map((team) => (
            <Card key={team} icon={team[0]}>
              <h3>{team}</h3>
              <p>Placeholder area for future hiring plans, role descriptions, and candidate privacy notices.</p>
            </Card>
          ))}
        </div>
      </Section>
    </>
  )
}
