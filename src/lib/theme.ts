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

const isDark = () => document.documentElement.classList.contains('dark')

export function useIsDark(): boolean {
  return useSyncExternalStore(subscribe, isDark)
}

export function toggleTheme(): void {
  const dark = document.documentElement.classList.toggle('dark')
  try {
    localStorage.theme = dark ? 'dark' : 'light'
  } catch {
    // Storage can be blocked. The theme still changes for this visit.
  }
  listeners.forEach((listener) => listener())
}
