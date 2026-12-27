import { useSyncExternalStore } from 'react'

/**
 * The homepage entrance, once per page load:
 * `art` (only the artwork is visible), `text` (name, nav and links fade in), `done`.
 */
export type EntrancePhase = 'art' | 'text' | 'done'

const plays =
  typeof window !== 'undefined' &&
  window.location.pathname === '/' &&
  window.location.hash === '' &&
  !window.matchMedia('(prefers-reduced-motion: reduce)').matches

let phase: EntrancePhase = plays ? 'art' : 'done'
const listeners = new Set<() => void>()

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export const entrancePhase = () => phase

export function useEntrancePhase(): EntrancePhase {
  return useSyncExternalStore(subscribe, entrancePhase)
}

/** Moves forward only, so a late cue cannot hide text that is already showing. */
export function advanceEntrance(to: 'text' | 'done'): void {
  if (phase === 'done' || phase === to) return
  phase = to
  listeners.forEach((listener) => listener())
}
