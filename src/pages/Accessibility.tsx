import { Card } from '../components/Card'
import { LegalNotice } from '../components/LegalNotice'
import { PageHero } from '../components/PageHero'
import { Section } from '../components/Section'
import { usePageMeta } from '../lib/meta'

export function AccessibilityPage() {
  usePageMeta({
    title: 'AltoFi Accessibility',
    description: 'AltoFi accessibility commitment placeholder and frontend accessibility features.',
  })

  return (
    <>
      <PageHero
        eyebrow="Accessibility"
        title="Accessible foundations for a future regulated experience."
        description="The frontend includes semantic HTML, focus states, labels, responsive layout, and visible empty states. Formal accessibility testing remains a prelaunch TODO."
        badge="Accessibility review required"
      />
      <Section title="Current frontend practices">
        <div className="grid grid--3">
          <Card icon="S">
            <h3>Semantic structure</h3>
            <p>Pages use landmarks, headings, labels, lists, and readable link text to support assistive technologies.</p>
          </Card>
          <Card icon="F">
            <h3>Focus states</h3>
            <p>Keyboard focus is visible across buttons, links, form fields, skip links, and menu controls.</p>
          </Card>
          <Card icon="R">
            <h3>Responsive layout</h3>
            <p>Navigation, cards, forms, and dashboard previews reflow for desktop and mobile viewports.</p>
          </Card>
        </div>
      </Section>
      <Section compact muted>
        <LegalNotice title="Accessibility placeholder">
          This page needs formal WCAG testing, assistive technology review, support process definition, and legal review before launch.
        </LegalNotice>
      </Section>
    </>
  )
}
