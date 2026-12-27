import type { ReactNode } from 'react'
import { useLocation } from 'react-router-dom'
import { useEntrancePhase } from '@/lib/entrance'
import SiteFooter from './site/SiteFooter'
import SiteNav from './site/SiteNav'

/** Pages that are a picture and a short list. Everything else is a reading column with a footer. */
const pictured: readonly string[] = ['/', '/research', '/work', '/blog', '/about']

export default function Layout({ children }: { children: ReactNode }) {
  const path = useLocation().pathname.replace(/(.)\/$/, '$1')

  return (
    <div id="top" data-entrance={useEntrancePhase()}>
      <SiteNav />
      {pictured.includes(path) ? (
        children
      ) : (
        <>
          <main className="column page" key={path}>
            {children}
          </main>
          <SiteFooter />
        </>
      )}
    </div>
  )
}
