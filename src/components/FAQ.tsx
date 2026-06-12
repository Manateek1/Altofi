import type { FAQItem } from '../data/faqs'

type FAQProps = {
  items: FAQItem[]
}

export function FAQ({ items }: FAQProps) {
  return (
    <div className="faq-list">
      {items.map((item) => (
        <details className="faq-item" key={item.question}>
          <summary>{item.question}</summary>
          <p>{item.answer}</p>
        </details>
      ))}
    </div>
  )
}
