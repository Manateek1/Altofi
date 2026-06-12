import type { ReactNode } from 'react'

type CardProps = {
  children: ReactNode
  icon?: string
  elevated?: boolean
  dark?: boolean
}

export function Card({ children, icon, elevated = false, dark = false }: CardProps) {
  const className = ['card', elevated ? 'card--elevated' : '', dark ? 'card--dark' : '']
    .filter(Boolean)
    .join(' ')

  return (
    <article className={className}>
      {icon ? <span className="card__icon" aria-hidden="true">{icon}</span> : null}
      {children}
    </article>
  )
}
