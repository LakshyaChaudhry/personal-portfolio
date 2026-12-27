import { Link } from 'react-router-dom'

const links = [
  { label: 'Home', to: '/' },
  { label: 'Research', to: '/#research' },
  { label: 'Experience', to: '/#work' },
  { label: 'Posts', to: '/blog' },
  { label: 'About', to: '/#about' },
] as const

export default function SiteNav() {
  return (
    <nav className="site-nav" aria-label="Main">
      {links.map(({ label, to }) => (
        <Link key={to} to={to}>
          {label}
        </Link>
      ))}
    </nav>
  )
}
