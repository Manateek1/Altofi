import { Link } from 'react-router-dom'
import { Badge } from './Badge'

type ProductCardProps = {
  title: string
  href: string
  description: string
  badge: string
  audience: string
  outcomes: string[]
}

export function ProductCard({ title, href, description, badge, audience, outcomes }: ProductCardProps) {
  return (
    <Link className="product-card" to={href}>
      <span className="product-card__top">
        <Badge>{badge}</Badge>
        <span className="product-card__arrow" aria-hidden="true">-&gt;</span>
      </span>
      <h3>{title}</h3>
      <p>{audience}</p>
      <ul className="mini-list" aria-label={`${title} highlights`}>
        {outcomes.map((outcome) => (
          <li key={outcome}>{outcome}</li>
        ))}
      </ul>
      <span className="product-card__description">{description}</span>
    </Link>
  )
}
