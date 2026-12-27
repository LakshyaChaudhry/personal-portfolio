import { Link, useLocation } from 'react-router-dom'
import { profile } from '@/content/profile'
import ThemeToggle from './ThemeToggle'

export default function SiteFooter() {
  const { pathname } = useLocation()

  return (
    <footer className="site-footer">
      <a href={profile.email}>Email me</a>
      <a href={profile.github}>GitHub</a>
      <a href={profile.linkedin}>LinkedIn</a>
      <a href={profile.x}>X</a>
      <Link to={{ pathname, hash: '#top' }}>Top</Link>
      <ThemeToggle />
    </footer>
  )
}
