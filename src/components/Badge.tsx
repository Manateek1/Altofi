import type { ReactNode } from 'react'

type BadgeProps = {
  children: ReactNode
  tone?: 'default' | 'gold' | 'blue'
}

export function Badge({ children, tone = 'default' }: BadgeProps) {
  const toneClass = tone === 'default' ? '' : ` badge--${tone}`

  return <span className={`badge${toneClass}`}>{children}</span>
}
