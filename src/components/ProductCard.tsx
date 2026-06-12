import { Link } from 'react-router-dom'
import { Badge } from './Badge'

type ProductCardProps = {
  title: string
  href: string
  description: string
  badge: string
}

export function ProductCard({ title, href, description, badge }: ProductCardProps) {
  return (
    <Link className="product-card" to={href}>
      <span className="product-card__top">
        <Badge>{badge}</Badge>
        <span aria-hidden="true">→</span>
      </span>
      <h3>{title}</h3>
      <p>{description}</p>
    </Link>
  )
}
