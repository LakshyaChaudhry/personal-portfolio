import type { ReactNode } from 'react'
import { useLocation } from 'react-router-dom'
import SiteFooter from './site/SiteFooter'
import SiteNav from './site/SiteNav'

export default function Layout({ children }: { children: ReactNode }) {
  const isHome = useLocation().pathname === '/'

  return (
    <div id="top">
      {isHome ? (
        children
      ) : (
        <>
          <header className="page-header">
            <SiteNav />
          </header>
          <main className="column page">{children}</main>
        </>
      )}
      <SiteFooter />
    </div>
  )
}
