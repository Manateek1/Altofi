import { useMemo, useState } from 'react'
import { Card } from '../components/Card'
import { FAQ } from '../components/FAQ'
import { PageHero } from '../components/PageHero'
import { Section } from '../components/Section'
import { helpCategories, helpFAQs } from '../data/faqs'
import { usePageMeta } from '../lib/meta'

export function HelpCenterPage() {
  const [query, setQuery] = useState('')
  const normalizedQuery = query.trim().toLowerCase()

  usePageMeta({
    title: 'AltoFi Help Center',
    description: 'AltoFi help center with searchable categories and common questions.',
  })

  const filteredCategories = useMemo(() => {
    if (!normalizedQuery) return helpCategories

    return helpCategories.filter((category) => {
      const haystack = `${category.title} ${category.description} ${category.questions.join(' ')}`.toLowerCase()
      return haystack.includes(normalizedQuery)
    })
  }, [normalizedQuery])

  const filteredFAQs = helpFAQs.filter(({ question, answer }) =>
    `${question} ${answer}`.toLowerCase().includes(normalizedQuery),
  )

  return (
    <>
      <PageHero
        eyebrow="Help Center"
        title="Find answers without implying live services."
        description="Search product, security, legal, and support topics for the AltoFi concept. Support content is placeholder until launch."
        badge="Search UI preview"
      />
      <Section title="Search support topics">
        <label className="search-box">
          <span aria-hidden="true">⌕</span>
          <input
            type="search"
            aria-label="Search help topics"
            placeholder="Search help topics"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
        {filteredCategories.length > 0 && (
          <div className="grid grid--2" style={{ marginTop: 24 }}>
            {filteredCategories.map((category) => (
              <Card key={category.title}>
                <h3>{category.title}</h3>
                <p>{category.description}</p>
                <ul className="feature-list">
                  {category.questions.map((question) => (
                    <li key={question}>{question}</li>
                  ))}
                </ul>
              </Card>
            ))}
          </div>
        )}
        {filteredCategories.length === 0 && filteredFAQs.length === 0 ? (
          <div className="empty-state" style={{ marginTop: 24 }}>
            No matching help topics. Try a product, security, legal, or waitlist search.
          </div>
        ) : null}
      </Section>
      {filteredFAQs.length > 0 && (
        <Section muted title="Common questions">
          <FAQ items={filteredFAQs} />
        </Section>
      )}
    </>
  )
}
