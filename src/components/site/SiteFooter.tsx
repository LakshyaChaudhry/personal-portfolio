import { Link, useLocation } from 'react-router-dom'
import { toggleTheme, useIsDark } from '@/lib/theme'
import { profile } from '@/content/profile'

export default function SiteFooter() {
  const isDark = useIsDark()
  const { pathname } = useLocation()

  return (
    <footer className="site-footer">
      <a href={profile.email}>Email me</a>
      <a href={profile.github}>GitHub</a>
      <a href={profile.linkedin}>LinkedIn</a>
      <a href={profile.x}>X</a>
      <Link to={{ pathname, hash: '#top' }}>Top</Link>
      <button type="button" className="theme-toggle" onClick={toggleTheme} aria-label="Dark mode" aria-pressed={isDark} />
    </footer>
  )
}
