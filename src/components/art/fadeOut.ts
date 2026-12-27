const FADE_MS = 480

/** Leaves a fading copy of a canvas in place while the page around it changes. */
export function fadeOut(canvas: HTMLCanvasElement): void {
  if (canvas.width === 0 || canvas.height === 0 || !canvas.isConnected) return
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const box = canvas.getBoundingClientRect()
  const copy = document.createElement('canvas')
  copy.width = canvas.width
  copy.height = canvas.height
  copy.getContext('2d')?.drawImage(canvas, 0, 0)
  copy.className = 'art-leaving'
  copy.setAttribute('aria-hidden', 'true')
  Object.assign(copy.style, { left: `${box.left}px`, top: `${box.top}px`, width: `${box.width}px`, height: `${box.height}px` })
  document.body.append(copy)
  setTimeout(() => copy.remove(), FADE_MS)
}
