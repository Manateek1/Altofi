import type { ReactNode } from 'react'
import { Badge } from './Badge'

type PageHeroProps = {
  eyebrow: string
  title: string
  description: string
  badge?: string
  actions?: ReactNode
  aside?: ReactNode
  proof?: string[]
}

export function PageHero({ eyebrow, title, description, badge, actions, aside, proof }: PageHeroProps) {
  return (
    <section className="page-hero">
      <div className="container page-hero__inner">
        <div className="page-hero__copy">
          <span className="eyebrow">{eyebrow}</span>
          <h1>{title}</h1>
          <p className="lead">{description}</p>
          {badge ? <Badge tone="blue">{badge}</Badge> : null}
          {proof?.length ? (
            <div className="hero-proof" aria-label="Highlights">
              {proof.map((item) => (
                <Badge key={item}>{item}</Badge>
              ))}
            </div>
          ) : null}
          {actions ? <div className="page-hero__actions">{actions}</div> : null}
        </div>
        {aside ? <div className="page-hero__aside">{aside}</div> : null}
      </div>
    </section>
  )
}
