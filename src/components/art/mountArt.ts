import { Push, TAU } from './halftone'
import type { Box, Pen, Scene, SceneFactory, Stage } from './halftone'
import { day, night } from './palette'

const PHONE_WIDTH = 760
const MIN_SCREEN = 600
const MAX_PIXEL_RATIO = 2
/** A stalled frame does not make the picture jump ahead. */
const MAX_STEP_MS = 60
/** Far past every arrival, for people who prefer no motion. */
const SETTLED_MS = 60_000
/** Share of the window a pinned picture takes on phones. */
const PINNED_HEIGHT = 0.45

export type MountedArt = {
  setDark: (dark: boolean) => void
  destroy: () => void
}

type Options = { pinned: boolean; dark: boolean }

/** Runs a scene on a canvas. Returns null when 2D canvas is unavailable: the page reads fine without it. */
export function mountArt(canvas: HTMLCanvasElement, create: SceneFactory, options: Options): MountedArt | null {
  const ctx = canvas.getContext('2d')
  const page = canvas.parentElement
  if (ctx === null || page === null) return null

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
  const push = new Push()
  const at = { x: 0, y: 0 }
  let dark = options.dark
  let width = 0
  let height = 0
  let scene: Scene | null = null
  let stage: Stage | null = null
  let active = -1
  let pointer: Stage['pointer'] = null
  let lit = -1
  let clock = 0
  let lastFrame: number | null = null
  let frame = 0
  let elapsed = 0
  let fill = ''

  const entries = () => page.querySelectorAll<HTMLElement>('[data-entry]')

  const toCanvas = (box: DOMRect): Box => {
    const origin = canvas.getBoundingClientRect()
    return { x: box.left - origin.left, y: box.top - origin.top, width: box.width, height: box.height }
  }

  const textLines = () => {
    const lines: Box[] = []
    const range = document.createRange()
    page.querySelectorAll('[data-entry] :is(h2, p, .links)').forEach((element) => {
      range.selectNodeContents(element)
      for (const line of range.getClientRects()) lines.push(toCanvas(line))
    })
    return lines
  }

  const light = (index: number) => {
    if (index === lit) return
    lit = index
    entries().forEach((entry, i) => entry.toggleAttribute('data-lit', i === index))
  }

  const pen: Pen = {
    dot(x, y, radius, color, alpha = 1) {
      if (alpha <= 0.02 || radius <= 0.15) return
      push.apply(x, y, at)
      if (color !== fill) ctx.fillStyle = fill = color
      ctx.globalAlpha = Math.min(1, alpha)
      ctx.beginPath()
      ctx.arc(at.x, at.y, radius, 0, TAU)
      ctx.fill()
    },
    follow: (ms) => (reducedMotion.matches ? 1 : 1 - Math.exp(-elapsed / ms)),
  }

  const render = () => {
    ctx.clearRect(0, 0, width, height)
    fill = ''
    if (stage) {
      stage.active = active
      stage.pointer = pointer
    }
    scene?.draw(clock, pen)
  }

  /** One finished picture. Drawn twice, so a scene that swaps its subject can complete the swap. */
  const renderStill = () => {
    for (let i = 0; i < 2; i++) {
      clock += SETTLED_MS
      render()
    }
  }

  const animate = (now: number) => {
    elapsed = Math.min(MAX_STEP_MS, lastFrame === null ? 1000 / 60 : now - lastFrame)
    lastFrame = now
    clock += elapsed
    push.step(elapsed)
    render()
    frame = requestAnimationFrame(animate)
  }

  const start = () => {
    cancelAnimationFrame(frame)
    lastFrame = null
    if (reducedMotion.matches) renderStill()
    else frame = requestAnimationFrame(animate)
  }

  const build = () => {
    const screen = Math.max(MIN_SCREEN, window.innerHeight)
    const phone = page.clientWidth <= PHONE_WIDTH
    width = page.clientWidth
    height = options.pinned && phone ? Math.round(screen * PINNED_HEIGHT) : page.clientHeight
    if (width === 0 || height === 0) return
    const ratio = Math.min(MAX_PIXEL_RATIO, window.devicePixelRatio || 1)
    canvas.style.width = `${width}px`
    canvas.style.height = `${height}px`
    canvas.width = Math.round(width * ratio)
    canvas.height = Math.round(height * ratio)
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
    stage = {
      width,
      height,
      screen,
      phone,
      palette: dark ? night : day,
      active,
      pointer,
      entry: (index) => {
        const entry = entries()[index]
        return entry ? toCanvas(entry.getBoundingClientRect()) : null
      },
      textLines,
      light,
    }
    scene = create(stage)
    start()
  }

  const setActive = (target: EventTarget | null) => {
    const entry = target instanceof Element ? target.closest('[data-entry]') : null
    const next = entry === null ? -1 : [...entries()].indexOf(entry as HTMLElement)
    if (next === active) return
    active = next
    if (reducedMotion.matches) renderStill()
  }

  const onPointerMove = (event: PointerEvent) => {
    // A finger scrolling the page is not pointing at anything.
    if (event.pointerType === 'touch') return
    const box = canvas.getBoundingClientRect()
    pointer = { x: event.clientX - box.left, y: event.clientY - box.top }
    if (!reducedMotion.matches) push.move(pointer.x, pointer.y)
    setActive(event.target)
  }
  const onPointerLeave = () => setActive(null)
  const onFocus = (event: FocusEvent) => setActive(event.target)
  const onClick = (event: MouseEvent) => {
    if (event.target instanceof Element && event.target.closest('a, button')) return
    if (!reducedMotion.matches) scene?.click?.(clock)
    setActive(event.target)
  }
  /** Phones: the picture follows the entry in the middle of the space below it. */
  const onScroll = () => {
    if (!stage?.phone) return
    const middle = window.innerHeight * (1 + PINNED_HEIGHT) * 0.47
    let nearest: Element | null = null
    let best = Infinity
    entries().forEach((entry) => {
      const { top, bottom } = entry.getBoundingClientRect()
      const distance = Math.abs((top + bottom) / 2 - middle)
      if (distance < best) [best, nearest] = [distance, entry]
    })
    // At either end of the page the first and last entries may never reach the middle.
    const list = entries()
    if (window.scrollY < 8) nearest = list[0]
    else if (window.scrollY + window.innerHeight > document.documentElement.scrollHeight - 8) nearest = list[list.length - 1]
    setActive(nearest)
  }

  page.addEventListener('pointermove', onPointerMove)
  page.addEventListener('pointerleave', onPointerLeave)
  page.addEventListener('focusin', onFocus)
  page.addEventListener('click', onClick)
  if (options.pinned) window.addEventListener('scroll', onScroll, { passive: true })
  reducedMotion.addEventListener('change', start)
  const observer = new ResizeObserver(() => {
    const phone = page.clientWidth <= PHONE_WIDTH
    if (page.clientWidth !== width || (!(options.pinned && phone) && page.clientHeight !== height)) build()
  })
  observer.observe(page)
  build()

  return {
    setDark(next) {
      if (next === dark) return
      dark = next
      build()
    },
    destroy() {
      cancelAnimationFrame(frame)
      observer.disconnect()
      page.removeEventListener('pointermove', onPointerMove)
      page.removeEventListener('pointerleave', onPointerLeave)
      page.removeEventListener('focusin', onFocus)
      page.removeEventListener('click', onClick)
      window.removeEventListener('scroll', onScroll)
      reducedMotion.removeEventListener('change', start)
    },
  }
}
