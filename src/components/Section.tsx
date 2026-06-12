import type { ReactNode } from 'react'

type SectionProps = {
  children: ReactNode
  eyebrow?: string
  title?: string
  description?: string
  muted?: boolean
  compact?: boolean
  centered?: boolean
}

export function Section({
  children,
  eyebrow,
  title,
  description,
  muted = false,
  compact = false,
  centered = false,
}: SectionProps) {
  const classes = ['section', muted ? 'section--muted' : '', compact ? 'section--compact' : '']
    .filter(Boolean)
    .join(' ')

  return (
    <section className={classes}>
      <div className="container">
        {title ? (
          <div className={`section__header${centered ? ' section__header--center' : ''}`}>
            {eyebrow ? <span className="eyebrow">{eyebrow}</span> : null}
            <h2>{title}</h2>
            {description ? <p className="lead">{description}</p> : null}
          </div>
        ) : null}
        {children}
      </div>
    </section>
  )
}
