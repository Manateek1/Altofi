import { useLayoutEffect, useRef, type ReactNode } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'

export function RouteMain({ children }: { children: ReactNode }) {
  const { pathname, hash } = useLocation()
  const navigation = useNavigationType()
  const previousPath = useRef(pathname)
  const main = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    const changedPage = previousPath.current !== pathname
    previousPath.current = pathname
    if (changedPage && navigation !== 'POP' && !hash) {
      main.current?.focus({ preventScroll: true })
      window.scrollTo({ top: 0, behavior: 'instant' })
    }
  }, [hash, navigation, pathname])

  return <main id="main-content" ref={main} tabIndex={-1}>{children}</main>
}
