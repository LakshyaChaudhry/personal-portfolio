import { NavLink } from 'react-router-dom'
import ThemeToggle from './ThemeToggle'

const links = [
  { label: 'Home', to: '/' },
  { label: 'Research', to: '/research' },
  { label: 'Work', to: '/work' },
  { label: 'Posts', to: '/blog' },
  { label: 'About', to: '/about' },
] as const

export default function SiteNav() {
  return (
    <nav className="site-nav" aria-label="Main">
      {links.map(({ label, to }) => (
        <NavLink key={to} to={to} end={to === '/'}>
          {label}
        </NavLink>
      ))}
      <ThemeToggle />
    </nav>
  )
}
