import { Badge } from '../components/Badge'
import { Button } from '../components/Button'
import { Card } from '../components/Card'
import { FeatureGrid } from '../components/FeatureGrid'
import { LegalNotice } from '../components/LegalNotice'
import { PageHero } from '../components/PageHero'
import { Section } from '../components/Section'
import { StatCard } from '../components/StatCard'
import { productPages, type ProductId } from '../data/products'
import { usePageMeta } from '../lib/meta'

type ProductPageProps = {
  productId: ProductId
}

export function ProductPage({ productId }: ProductPageProps) {
  const product = productPages[productId]

  usePageMeta({
    title: `AltoFi ${productId[0].toUpperCase()}${productId.slice(1)} | Concept preview`,
    description: product.description,
  })

  return (
    <>
      <PageHero
        eyebrow={product.eyebrow}
        title={product.title}
        description={product.description}
        badge={product.badge}
        proof={product.heroBullets}
        actions={(
          <>
            <Button href="/waitlist">Join the Waitlist</Button>
            <Button href="/dashboard-preview" variant="secondary">View Dashboard Preview</Button>
          </>
        )}
        aside={(
          <Card dark elevated>
            <Badge tone="gold">Concept guardrails</Badge>
            <h3>{product.audience}</h3>
            <ul className="feature-list">
              {product.disclosures.map((disclosure) => (
                <li key={disclosure}>{disclosure}</li>
              ))}
            </ul>
          </Card>
        )}
      />
      <Section
        title="What the preview covers"
        description="These cards define the expected frontend surface without implying currently available services."
      >
        <FeatureGrid features={product.features} />
      </Section>
      <Section
        muted
        title="Preview journey"
        description="The page shows how the future workflow should feel while each regulated step remains blocked until review."
      >
        <div className="journey-grid">
          {product.journey.map((item) => (
            <article className="journey-step" key={item.step}>
              <span>{item.step}</span>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
            </article>
          ))}
        </div>
      </Section>
      <Section muted title="Readiness markers">
        <div className="grid grid--3 readiness-grid">
          {product.stats.map((stat) => (
            <StatCard key={stat.label} {...stat} />
          ))}
          {product.readiness.map((item) => (
            <Card key={item.label}>
              <span className="readiness-status">{item.status}</span>
              <h3>{item.label}</h3>
              <p>This dependency must be resolved before the concept can become a live product surface.</p>
            </Card>
          ))}
        </div>
      </Section>
      <Section compact>
        <LegalNotice title={`${product.badge} disclosure`} />
      </Section>
    </>
  )
}
