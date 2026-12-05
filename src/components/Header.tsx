import { useEffect, useState } from 'react'
import { Link, matchPath, useLocation } from 'react-router-dom'
import { navGroups } from '../data/site'
import { Button } from './Button'

export function Header() {
  const location = useLocation()
  return <HeaderNavigation key={location.key} pathname={location.pathname} />
}

function HeaderNavigation({ pathname }: { pathname: string }) {
  const currentPage = (href: string) => matchPath(href, pathname) ? 'page' : undefined
  const [isOpen, setIsOpen] = useState(false)
  const [openGroup, setOpenGroup] = useState<{ panelId: string; pinned: boolean } | null>(null)

  useEffect(() => {
    if (!openGroup) return
    const trigger = document.getElementById(`${openGroup.panelId}-trigger`)
    function handleEscape(event: KeyboardEvent) {
      if (event.key !== 'Escape') return
      if (trigger?.parentElement?.contains(document.activeElement)) trigger.focus()
      setOpenGroup(null)
    }
    document.addEventListener('keydown', handleEscape)
    return () => document.removeEventListener('keydown', handleEscape)
  }, [openGroup])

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
          {navGroups.map((group) => {
            const panelId = `primary-${group.label.toLowerCase()}`
            const expanded = openGroup?.panelId === panelId
            return (
              <div
                className="nav-group"
                key={group.label}
                onPointerLeave={(event) => {
                  if (expanded && !openGroup?.pinned && !event.currentTarget.contains(document.activeElement)) {
                    setOpenGroup(null)
                  }
                }}
                onBlur={(event) => {
                  if (expanded && !event.currentTarget.contains(event.relatedTarget)) setOpenGroup(null)
                }}
              >
                <button
                  className="nav-group__label"
                  type="button"
                  id={`${panelId}-trigger`}
                  aria-controls={panelId}
                  aria-expanded={expanded}
                  onPointerEnter={(event) => {
                    if (event.pointerType !== 'mouse' || expanded) return
                    if (openGroup && document.getElementById(openGroup.panelId)?.contains(document.activeElement)) return
                    setOpenGroup({ panelId, pinned: false })
                  }}
                  onClick={() => setOpenGroup(
                    expanded && openGroup.pinned ? null : { panelId, pinned: true },
                  )}
                >
                  {group.label}
                </button>
                <div id={panelId} className={`nav-group__menu${expanded ? ' is-open' : ''}`} inert={!expanded}>
                  {group.links.map((link) => (
                    <Link className="nav-link nav-link--panel" key={link.href} to={link.href} aria-current={currentPage(link.href)} onClick={closeMenu}>
                      {link.label}
                      {link.description ? <span className="nav-link__description">{link.description}</span> : null}
                    </Link>
                  ))}
                </div>
              </div>
            )
          })}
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
                  aria-current={currentPage(link.href)}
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
