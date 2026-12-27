import type { ReactNode } from 'react'
import { matchPath, useLocation } from 'react-router-dom'
import { useEntrancePhase } from '@/lib/entrance'
import HalftoneBay from './home/HalftoneBay'
import SiteFooter from './site/SiteFooter'
import SiteNav from './site/SiteNav'

export default function Layout({ children }: { children: ReactNode }) {
  const { pathname } = useLocation()
  const phase = useEntrancePhase()
  // The full scene on the homepage, a band of deck and water on the other
  // pages, and no artwork beside a post. One instance, so it can glide between.
  const view = pathname === '/' ? 'home' : matchPath('/blog/:slug', pathname) ? 'reading' : 'page'

  return (
    <div id="top" className={`view-${view}`} data-entrance={phase}>
      <SiteNav />
      {view !== 'reading' && <HalftoneBay />}
      {view === 'home' ? (
        children
      ) : (
        <>
          <main className="column page" key={pathname}>
            {children}
          </main>
          <SiteFooter />
        </>
      )}
    </div>
  )
}
