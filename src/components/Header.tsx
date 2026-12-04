import { useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { navGroups } from '../data/site'
import { Button } from './Button'

export function Header() {
  const location = useLocation()
  return <HeaderNavigation key={location.key} pathname={location.pathname} />
}

function HeaderNavigation({ pathname }: { pathname: string }) {
  const [isOpen, setIsOpen] = useState(false)
  const [openGroup, setOpenGroup] = useState<string | null>(null)

  const closeMenu = () => {
    setIsOpen(false)
    setOpenGroup(null)
  }

  return (
    <header className="site-header">
      <div className="container site-header__inner">
        <Link className="brand" to="/" onClick={closeMenu} aria-label="AltoFi home">
          <span className="brand__mark" aria-hidden="true" />
          <span className="brand__name">AltoFi</span>
        </Link>
        <nav className="desktop-nav" aria-label="Primary navigation">
          {navGroups.map((group) => (
            <div className="nav-group" key={group.label} onMouseLeave={() => setOpenGroup(null)}>
              <button
                className="nav-group__label"
                type="button"
                aria-expanded={openGroup === group.label}
                aria-haspopup="true"
                onClick={() => setOpenGroup((current) => (current === group.label ? null : group.label))}
              >
                {group.label}
              </button>
              <div className={`nav-group__menu${openGroup === group.label ? ' is-open' : ''}`}>
                {group.links.map((link) => (
                  <NavLink className="nav-link nav-link--panel" key={link.href} to={link.href} end onClick={closeMenu}>
                    {link.label}
                    {link.description ? <span className="nav-link__description">{link.description}</span> : null}
                  </NavLink>
                ))}
              </div>
            </div>
          ))}
        </nav>
        <div className="header-actions">
          <Button href="/dashboard-preview" variant="ghost">Preview</Button>
          <Button href="/waitlist">Join the Waitlist</Button>
          <button
            className="mobile-menu-button"
            type="button"
            aria-controls="mobile-nav"
            aria-expanded={isOpen}
            aria-label="Toggle menu"
            onClick={() => setIsOpen((current) => !current)}
          >
            <span className="mobile-menu-button__bars" />
          </button>
        </div>
      </div>
      <nav id="mobile-nav" className={`mobile-nav${isOpen ? ' is-open' : ''}`} aria-label="Mobile navigation">
        <div className="container mobile-nav__inner">
          {navGroups.map((group) => (
            <div className="mobile-nav__group" key={group.label}>
              <span className="mobile-nav__label">{group.label}</span>
              {group.links.map((link) => (
                <Link
                  className="mobile-nav__link"
                  key={link.href}
                  to={link.href}
                  aria-current={pathname === link.href ? 'page' : undefined}
                  onClick={closeMenu}
                >
                  {link.label}
                </Link>
              ))}
            </div>
          ))}
          <Button href="/waitlist" fullWidth>Join the Waitlist</Button>
        </div>
      </nav>
    </header>
  )
}
