import { useEffect, useRef } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'

/** Makes `#section` links work across routes, and starts each new page at the top. */
export default function ScrollManager() {
  const { pathname, hash, key } = useLocation()
  const navigationType = useNavigationType()
  const previousPath = useRef<string | null>(null)

  useEffect(() => {
    const samePage = previousPath.current === pathname
    const firstLoad = previousPath.current === null
    previousPath.current = pathname
    // Same page: follow the CSS, which is smooth unless reduced motion is on.
    const behavior = samePage ? 'auto' : 'instant'

    if (hash !== '') {
      const target = document.getElementById(decodeHash(hash))
      if (target === null) return
      target.scrollIntoView({ behavior })
      // Move keyboard focus along with the view, as a native anchor would.
      if (!target.hasAttribute('tabindex')) target.tabIndex = -1
      target.focus({ preventScroll: true })
      return
    }
    // The browser restores the position on reload and same-page back.
    if (firstLoad || (samePage && navigationType === 'POP')) return
    window.scrollTo({ top: 0, behavior })
  }, [pathname, hash, key, navigationType])

  return null
}

function decodeHash(hash: string): string {
  try {
    return decodeURIComponent(hash.slice(1))
  } catch {
    return hash.slice(1)
  }
}
