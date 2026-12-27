import { BayMotion } from './bayMotion'
import { buildScene } from './bayScene'

const MAX_PIXEL_RATIO = 2
const PUSH_INTERVAL_MS = 15
const TAU = Math.PI * 2
/** Falling dots fade in over this many pixels, so they do not pop out of the top edge. */
const FADE_IN = 48

// The bridge rains in once per page load, not each time someone returns home.
let hasRained = false

export type BayController = {
  setDark: (dark: boolean) => void
  destroy: () => void
}

/** Runs the bay on a canvas. Returns null when 2D canvas is unavailable. */
export function mountBay(canvas: HTMLCanvasElement, initialDark: boolean): BayController | null {
  const ctx = canvas.getContext('2d')
  if (ctx === null) return null

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
  let dark = initialDark
  let width = 0
  let height = 0
  let motion = new BayMotion([])
  let frame = 0
  let lastFrame: number | null = null
  let lastPush = -Infinity
  let raining = !hasRained && !reducedMotion.matches

  const render = () => {
    ctx.clearRect(0, 0, width, height)
    const { dots, dx, dy } = motion
    let color = ''
    for (let i = 0; i < dots.length; i++) {
      const dot = dots[i]
      if (dot.color !== color) ctx.fillStyle = color = dot.color
      const y = dot.y + dy[i]
      if (y < -dot.size) continue
      ctx.globalAlpha = raining && dot.bridge && dy[i] < 0 ? dot.alpha * Math.min(1, Math.max(0, y / FADE_IN)) : dot.alpha
      ctx.beginPath()
      ctx.arc(dot.x + dx[i], y, dot.size, 0, TAU)
      ctx.fill()
    }
  }

  const stop = () => {
    cancelAnimationFrame(frame)
    frame = 0
    lastFrame = null
  }

  const animate = (now: number) => {
    const moving = motion.step(lastFrame === null ? 1000 / 60 : now - lastFrame)
    lastFrame = now
    if (raining) hasRained = true
    render()
    if (moving) {
      frame = requestAnimationFrame(animate)
    } else {
      raining = false
      stop()
    }
  }

  const build = () => {
    stop()
    width = canvas.clientWidth
    height = canvas.clientHeight
    if (width === 0 || height === 0) return
    const ratio = Math.min(MAX_PIXEL_RATIO, window.devicePixelRatio || 1)
    canvas.width = Math.round(width * ratio)
    canvas.height = Math.round(height * ratio)
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
    const clock = motion.rainClock
    motion = new BayMotion(buildScene(width, height, dark))
    // A resize or theme change mid-rain picks up where it was.
    if (raining) {
      motion.startRain(height, clock)
      frame = requestAnimationFrame(animate)
    }
    render()
  }

  const onPointer = (event: PointerEvent) => {
    if (reducedMotion.matches || event.timeStamp - lastPush < PUSH_INTERVAL_MS) return
    lastPush = event.timeStamp
    const box = canvas.getBoundingClientRect()
    motion.push(
      ((event.clientX - box.left) * width) / box.width,
      ((event.clientY - box.top) * height) / box.height,
      Math.min(94, width * 0.135),
    )
    if (frame === 0) frame = requestAnimationFrame(animate)
  }

  // Someone may turn on reduced motion while dots are still in flight.
  const onReducedMotion = () => {
    if (!reducedMotion.matches) return
    raining = false
    build()
  }

  canvas.addEventListener('pointermove', onPointer)
  canvas.addEventListener('pointerdown', onPointer)
  reducedMotion.addEventListener('change', onReducedMotion)
  const observer = new ResizeObserver(build)
  observer.observe(canvas)
  build()

  return {
    setDark(next) {
      if (next === dark) return
      dark = next
      build()
    },
    destroy() {
      stop()
      observer.disconnect()
      canvas.removeEventListener('pointermove', onPointer)
      canvas.removeEventListener('pointerdown', onPointer)
      reducedMotion.removeEventListener('change', onReducedMotion)
    },
  }
}
