import { Button } from '../components/Button'
import { Card } from '../components/Card'
import { PageHero } from '../components/PageHero'
import { Section } from '../components/Section'
import { usePageMeta } from '../lib/meta'

export function NotFoundPage() {
  usePageMeta({
    title: 'Page not found | AltoFi',
    description: 'The requested AltoFi page could not be found.',
  })

  return (
    <>
      <PageHero
        eyebrow="404"
        title="This page is not part of the AltoFi framework."
        description="The requested route does not exist. Return home or explore the product preview pages."
        badge="Not found"
      />
      <Section compact>
        <Card>
          <div className="cta-row">
            <Button href="/">Home</Button>
            <Button href="/waitlist" variant="secondary">Join the Waitlist</Button>
          </div>
        </Card>
      </Section>
    </>
  )
}
