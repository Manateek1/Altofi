import { requiredDisclaimer } from '../data/site'

type LegalNoticeProps = {
  title?: string
  children?: string
  security?: boolean
}

export function LegalNotice({ title = 'Important notice', children = requiredDisclaimer, security = false }: LegalNoticeProps) {
  return (
    <aside className={`notice${security ? ' notice--security' : ''}`} aria-label={title}>
      <strong>{title}</strong>
      <p>{children}</p>
    </aside>
  )
}
