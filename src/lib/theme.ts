import { useSyncExternalStore } from 'react'

// The `dark` class on <html> is the single source of truth. An inline script in
// index.html sets it before first paint from localStorage.theme, falling back
// to the system preference.
const listeners = new Set<() => void>()

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

/** How long day takes to become night. tide.css has the same times for the page. */
export const THEME_FADE_MS = 700
const INK_WAIT_MS = 210
const INK_FADE_MS = 280

/** How far text and artwork have changed, 0 to 1, `ms` into the fade. They wait for the paper to get halfway, then change quickly. */
export function inkFade(ms: number): number {
  const t = Math.max(0, Math.min(1, (ms - INK_WAIT_MS) / INK_FADE_MS))
  return t * t * (3 - 2 * t)
}

let fading: ReturnType<typeof setTimeout> | undefined

const isDark = () => document.documentElement.classList.contains('dark')

export function useIsDark(): boolean {
  return useSyncExternalStore(subscribe, isDark)
}

export function toggleTheme(): void {
  const root = document.documentElement
  // Holds back hover fades, which would trail behind the page's own.
  root.toggleAttribute('data-theme-fading', true)
  clearTimeout(fading)
  fading = setTimeout(() => root.removeAttribute('data-theme-fading'), THEME_FADE_MS + 50)
  const dark = root.classList.toggle('dark')
  try {
    localStorage.theme = dark ? 'dark' : 'light'
  } catch {
    // Storage can be blocked. The theme still changes for this visit.
  }
  listeners.forEach((listener) => listener())
}
