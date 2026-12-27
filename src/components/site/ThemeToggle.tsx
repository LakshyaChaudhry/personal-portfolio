import { toggleTheme, useIsDark } from '@/lib/theme'

export default function ThemeToggle() {
  const isDark = useIsDark()
  return (
    <button type="button" className="theme-toggle" onClick={toggleTheme} aria-label="Dark mode" aria-pressed={isDark} />
  )
}
