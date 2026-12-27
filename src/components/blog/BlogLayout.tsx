import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

export default function BlogLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Link to="/blog" className="back-link">
        ← All posts
      </Link>
      {children}
    </>
  )
}
