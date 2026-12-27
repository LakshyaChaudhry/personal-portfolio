import { useEffect, useLayoutEffect, useRef } from 'react'
import { useIsDark } from '@/lib/theme'
import { fadeOut } from './fadeOut'
import { mountArt } from './mountArt'
import type { MountedArt } from './mountArt'
import type { SceneFactory } from './halftone'

type Props = {
  scene: SceneFactory
  /** On phones, keep the picture in view and match it to the entry being read. */
  pinned?: boolean
}

/**
 * The halftone picture behind a page. Place it first inside a positioned
 * element whose list entries are marked with `data-entry`.
 */
export default function PageArt({ scene, pinned = false }: Props) {
  const isDark = useIsDark()
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const artRef = useRef<MountedArt | null>(null)

  // A layout effect, so the canvas is still on the page when it is copied on the way out.
  useLayoutEffect(() => {
    const canvas = canvasRef.current
    if (canvas === null) return
    const art = mountArt(canvas, scene, { pinned, dark: document.documentElement.classList.contains('dark') })
    artRef.current = art
    return () => {
      fadeOut(canvas)
      art?.destroy()
      artRef.current = null
    }
  }, [scene, pinned])

  useEffect(() => {
    artRef.current?.setDark(isDark)
  }, [isDark])

  return <canvas ref={canvasRef} className={pinned ? 'page-art pinned' : 'page-art'} aria-hidden="true" />
}
