import { Link, useParams } from 'react-router-dom'
import { Card } from '../components/Card'
import { LegalNotice } from '../components/LegalNotice'
import { PageHero } from '../components/PageHero'
import { Section } from '../components/Section'
import { legalDocuments, legalIndexTopics } from '../data/legal'
import { usePageMeta } from '../lib/meta'

export function LegalIndexPage() {
  usePageMeta({
    title: 'AltoFi Legal Center | Lawyer-review placeholders',
    description: 'AltoFi legal center with lawyer-review placeholders for terms, privacy, e-sign, deposits, cards, AML/KYC, and security.',
  })

  return (
    <>
      <PageHero
        eyebrow="Legal"
        title="Legal placeholders built for review."
        description="These pages are structured for counsel, compliance, and partner-bank review. They are not final customer agreements."
        badge="Lawyer review required"
      />
      <Section title="Legal documents">
        <div className="legal-layout">
          <Card>
            <h3>Topics covered</h3>
            <ul className="feature-list">
              {legalIndexTopics.map((topic) => (
                <li key={topic}>{topic}</li>
              ))}
            </ul>
          </Card>
          <div className="grid grid--2">
            {legalDocuments.map((document) => (
              <Link className="product-card" key={document.slug} to={`/legal/${document.slug}`}>
                <span className="product-card__top">
                  <span className="badge">Draft</span>
                  <span aria-hidden="true">→</span>
                </span>
                <h3>{document.title}</h3>
                <p>{document.description}</p>
              </Link>
            ))}
          </div>
        </div>
      </Section>
      <Section compact muted>
        <LegalNotice title="Legal center disclosure">
          Legal pages are placeholders and must be reviewed by qualified counsel before production use.
        </LegalNotice>
      </Section>
    </>
  )
}

export function LegalArticlePage() {
  const { slug } = useParams()
  const document = legalDocuments.find((item) => item.slug === slug)

  usePageMeta({
    title: document ? `AltoFi ${document.title} | Draft placeholder` : 'Legal document not found | AltoFi',
    description: document?.description ?? 'The requested AltoFi legal placeholder could not be found.',
  })

  if (!document) {
    return (
      <>
        <PageHero
          eyebrow="Legal"
          title="Legal document not found."
          description="The requested legal placeholder does not exist. Return to the legal center to review available documents."
          badge="404"
        />
        <Section compact>
          <Card>
            <Link to="/legal">Return to Legal Center</Link>
          </Card>
        </Section>
      </>
    )
  }

  return (
    <>
      <PageHero
        eyebrow="Draft legal placeholder"
        title={document.title}
        description={document.description}
        badge={document.updated}
      />
      <Section>
        <div className="legal-layout">
          <aside className="legal-nav">
            <Card>
              <h3>Legal center</h3>
              <ul className="feature-list">
                {legalDocuments.map((item) => (
                  <li key={item.slug}>
                    <Link to={`/legal/${item.slug}`}>{item.title}</Link>
                  </li>
                ))}
              </ul>
            </Card>
          </aside>
          <article className="legal-doc">
            <LegalNotice title="Lawyer-review placeholder">
              This document is draft placeholder text and is not a final agreement, disclosure, policy, or legal notice.
            </LegalNotice>
            {document.sections.map((section) => (
              <section className="legal-section" key={section.title}>
                <h2>{section.title}</h2>
                <p>{section.body}</p>
              </section>
            ))}
          </article>
        </div>
      </Section>
    </>
  )
}
