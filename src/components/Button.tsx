import { Link } from 'react-router-dom'
import type { ReactNode } from 'react'

type ButtonProps = {
  children: ReactNode
  href?: string
  variant?: 'primary' | 'secondary' | 'ghost'
  fullWidth?: boolean
  type?: 'button' | 'submit'
  icon?: ReactNode
  onClick?: () => void
}

export function Button({
  children,
  href,
  variant = 'primary',
  fullWidth = false,
  type = 'button',
  icon,
  onClick,
}: ButtonProps) {
  const className = `button button--${variant}${fullWidth ? ' button--full' : ''}`
  const content = (
    <>
      {icon ? <span className="button__icon" aria-hidden="true">{icon}</span> : null}
      {children}
    </>
  )

  if (href) {
    return (
      <Link className={className} to={href}>
        {content}
      </Link>
    )
  }

  return (
    <button className={className} type={type} onClick={onClick}>
      {content}
    </button>
  )
}
