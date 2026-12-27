import { useEffect, useRef, useState } from 'react'
import { toggleTheme, useIsDark } from '@/lib/theme'
import { mountBay } from './bayController'
import type { BayController } from './bayController'

export default function HalftoneBay() {
  const isDark = useIsDark()
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const bayRef = useRef<BayController | null>(null)
  const [hasCanvas, setHasCanvas] = useState(true)

  useEffect(() => {
    if (canvasRef.current === null) return
    const bay = mountBay(canvasRef.current, document.documentElement.classList.contains('dark'))
    if (bay === null) {
      setHasCanvas(false)
      return
    }
    bayRef.current = bay
    return () => {
      bay.destroy()
      bayRef.current = null
    }
  }, [])

  useEffect(() => {
    bayRef.current?.setDark(isDark)
  }, [isDark])

  return (
    <button
      type="button"
      className="bay"
      onClick={toggleTheme}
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
