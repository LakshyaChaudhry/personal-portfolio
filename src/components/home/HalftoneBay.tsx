import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { fadeOut } from '@/components/art/fadeOut'
import { advanceEntrance, entrancePhase, useEntrancePhase } from '@/lib/entrance'
import { toggleTheme, useIsDark } from '@/lib/theme'
import { mountBay } from './bayController'
import type { BayController } from './bayController'

/** Long enough for the last staggered fade in tide.css. */
const TEXT_FADE_MS = 2600

export default function HalftoneBay() {
  const isDark = useIsDark()
  const phase = useEntrancePhase()
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const bayRef = useRef<BayController | null>(null)
  const [hasCanvas, setHasCanvas] = useState(true)

  // A layout effect, so the canvas is still on the page when it is copied on the way out.
  useLayoutEffect(() => {
    const canvas = canvasRef.current
    if (canvas === null) return
    const bay = mountBay(canvas, {
      dark: document.documentElement.classList.contains('dark'),
      enter: entrancePhase() === 'art',
      onTextCue: () => advanceEntrance('text'),
    })
    if (bay === null) {
      setHasCanvas(false)
      advanceEntrance('done')
      return
    }
    bayRef.current = bay
    return () => {
      fadeOut(canvas)
      bay.destroy()
      bayRef.current = null
    }
  }, [])

  useEffect(() => {
    bayRef.current?.setDark(isDark)
  }, [isDark])

  // Any input skips the wait. Listening for click, not pointerdown, lets the
  // artwork's own click handler see that the entrance was still running.
  useEffect(() => {
    if (phase === 'done') {
      bayRef.current?.rush()
      return
    }
    const skip = () => advanceEntrance('done')
    const events = ['click', 'keydown', 'wheel', 'touchmove'] as const
    events.forEach((name) => window.addEventListener(name, skip, { passive: true }))
    const finish = phase === 'text' ? setTimeout(skip, TEXT_FADE_MS) : undefined
    return () => {
      clearTimeout(finish)
      events.forEach((name) => window.removeEventListener(name, skip))
    }
  }, [phase])

  return (
    <button
      type="button"
      className="bay"
      onClick={() => {
        if (entrancePhase() === 'done') toggleTheme()
      }}
      aria-pressed={isDark}
      aria-label="Golden Gate Bridge artwork: dark mode"
      title="Move across the bridge · Click for day or night"
    >
      {hasCanvas ? (
        <canvas ref={canvasRef} aria-hidden="true" />
      ) : (
        <img src={isDark ? '/assets/bay-night.webp' : '/assets/bay-day.webp'} alt="" />
      )}
    </button>
  )
}
