import { inkFade, THEME_FADE_MS } from '@/lib/theme'
import { ENTRANCE_MS, planEntrance, TEXT_AT_MS } from './bayEntrance'
import type { Pose } from './bayEntrance'
import { BayMotion } from './bayMotion'
import { buildScene } from './bayScene'

const MAX_PIXEL_RATIO = 2
const PUSH_INTERVAL_MS = 15
const FRAME_MS = 1000 / 60
/** A stalled frame does not make the entrance jump ahead. */
const MAX_ENTRANCE_STEP_MS = 60
/** Skipping plays the rest of the entrance this many times faster, instead of cutting. */
const RUSH = 9
const TAU = Math.PI * 2

export type BayController = {
  setDark: (dark: boolean) => void
  /** Hurries the entrance to its end. */
  rush: () => void
  destroy: () => void
}

type Options = {
  dark: boolean
  /** Play the entrance. When false, the finished picture is drawn at once. */
  enter: boolean
  /** Called once, when the entrance is far enough along for the text to appear. */
  onTextCue: () => void
}

/** Runs the bay on a canvas. Returns null when 2D canvas is unavailable. */
export function mountBay(canvas: HTMLCanvasElement, options: Options): BayController | null {
  const ctx = canvas.getContext('2d')
  if (ctx === null) return null

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
  const pose: Pose = { dx: 0, dy: 0, alpha: 1, scale: 1 }
  let dark = options.dark
  let width = 0
  let height = 0
  let motion = new BayMotion([])
  /** The picture in the other theme, while it fades out under this one. */
  let leaving: BayMotion | null = null
  let faded = 0
  let entrance = planEntrance([], 1, 1)
  let entering = options.enter
  let clock = 0
  let speed = 1
  let frame = 0
  let lastFrame: number | null = null
  let lastPush = -Infinity

  const paint = ({ dots, dx, dy }: BayMotion, strength: number) => {
    let color = ''
    for (let i = 0; i < dots.length; i++) {
      const dot = dots[i]
      if (entering) {
        entrance(i, clock, pose)
        if (pose.alpha <= 0.01) continue
      }
      if (dot.color !== color) ctx.fillStyle = color = dot.color
      ctx.globalAlpha = dot.alpha * pose.alpha * strength
      ctx.beginPath()
      ctx.arc(dot.x + dx[i] + pose.dx, dot.y + dy[i] + pose.dy, dot.size * pose.scale, 0, TAU)
      ctx.fill()
    }
  }

  const render = () => {
    ctx.clearRect(0, 0, width, height)
    if (leaving === null) {
      paint(motion, 1)
      return
    }
    // The two pictures share nearly every dot. The old one holds until it is
    // mostly covered, so the dots change color instead of thinning out.
    const share = inkFade(faded)
    paint(leaving, 1 - share ** 4)
    paint(motion, share)
  }

  const endEntrance = () => {
    entering = false
    pose.dx = pose.dy = 0
    pose.alpha = pose.scale = 1
  }

  const stop = () => {
    cancelAnimationFrame(frame)
    frame = 0
    lastFrame = null
  }

  const animate = (now: number) => {
    const elapsed = lastFrame === null ? FRAME_MS : now - lastFrame
    lastFrame = now
    const moving = motion.step(elapsed)
    if (entering) {
      const before = clock
      clock += Math.min(elapsed, MAX_ENTRANCE_STEP_MS) * speed
      if (before < TEXT_AT_MS && clock >= TEXT_AT_MS) options.onTextCue()
      if (clock >= ENTRANCE_MS) endEntrance()
    }
    if (leaving !== null) {
      leaving.step(elapsed)
      faded += Math.min(elapsed, MAX_ENTRANCE_STEP_MS)
      if (faded >= THEME_FADE_MS) leaving = null
    }
    render()
    if (moving || entering || leaving !== null) frame = requestAnimationFrame(animate)
    else stop()
  }

  const build = () => {
    stop()
    leaving = null
    width = canvas.clientWidth
    height = canvas.clientHeight
    if (width === 0 || height === 0) return
    const ratio = Math.min(MAX_PIXEL_RATIO, window.devicePixelRatio || 1)
    canvas.width = Math.round(width * ratio)
    canvas.height = Math.round(height * ratio)
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
    motion = new BayMotion(buildScene(width, height, dark))
    // A resize or theme change partway through picks up at the same moment.
    if (entering) {
      entrance = planEntrance(motion.dots, width, height)
      frame = requestAnimationFrame(animate)
    }
    render()
  }

  const onPointer = (event: PointerEvent) => {
    if (entering || reducedMotion.matches || event.timeStamp - lastPush < PUSH_INTERVAL_MS) return
    lastPush = event.timeStamp
    const box = canvas.getBoundingClientRect()
    motion.push(
      ((event.clientX - box.left) * width) / box.width,
      ((event.clientY - box.top) * height) / box.height,
      Math.min(94, width * 0.135),
    )
    if (frame === 0) frame = requestAnimationFrame(animate)
  }

  // Someone may turn on reduced motion while dots are still moving.
  const onReducedMotion = () => {
    if (!reducedMotion.matches) return
    if (entering) {
      endEntrance()
      options.onTextCue()
    }
    build()
  }

  canvas.addEventListener('pointermove', onPointer)
  canvas.addEventListener('pointerdown', onPointer)
  reducedMotion.addEventListener('change', onReducedMotion)
  const observer = new ResizeObserver(() => {
    if (canvas.clientWidth !== width || canvas.clientHeight !== height) build()
  })
  observer.observe(canvas)
  build()

  return {
    setDark(next) {
      if (next === dark) return
      dark = next
      if (entering || reducedMotion.matches || width === 0) {
        build()
        return
      }
      if (leaving !== null) {
        // Changed back partway: the same two pictures, the other way round.
        ;[motion, leaving] = [leaving, motion]
        faded = THEME_FADE_MS - faded
      } else {
        leaving = motion
        motion = new BayMotion(buildScene(width, height, dark))
        faded = 0
      }
      if (frame === 0) frame = requestAnimationFrame(animate)
    },
    rush() {
      speed = RUSH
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
