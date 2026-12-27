import { mixColors } from './palette'
import type { Palette } from './palette'

const { abs, ceil, exp, floor, hypot, max, min, sin, sqrt } = Math

export const TAU = Math.PI * 2
export const clamp = (value: number, low = 0, high = 1) => max(low, min(high, value))
export const mix = (from: number, to: number, share: number) => from + (to - from) * share
export const easeOut = (t: number) => 1 - (1 - clamp(t)) ** 3
export const easeInOut = (t: number) => {
  const x = clamp(t)
  return x * x * (3 - 2 * x)
}

/** 0 to 1, always the same for the same number. */
export function random(seed: number): number {
  const value = sin(seed * 127.1 + 311.7) * 43758.5453
  return value - floor(value)
}

export type Box = { x: number; y: number; width: number; height: number }

/** What a scene can see of the page it sits behind. All positions are CSS pixels on the canvas. */
export type Stage = {
  readonly width: number
  readonly height: number
  /** Height of the visible window, even when the page is taller. */
  readonly screen: number
  readonly phone: boolean
  /** Changes in place while day turns to night, so read a color when drawing with it. */
  readonly palette: Readonly<Palette>
  /** The list entry being pointed at, focused or read, or -1. */
  active: number
  pointer: { x: number; y: number } | null
  /** Bounding box of list entry `index`. */
  entry: (index: number) => Box | null
  /** One box per line of text on the page. */
  textLines: () => Box[]
  /** Marks list entry `index` as lit, or none for -1. */
  light: (index: number) => void
  /** With motion off, draws again after something other than the pointer changed. */
  redraw: () => void
}

export type Pen = {
  dot: (x: number, y: number, radius: number, color: string, alpha?: number) => void
  /** Share of the distance to cover this frame when easing toward a target over `ms`. */
  follow: (ms: number) => number
}

export type Scene = {
  /** Draws the moment `t` ms after the page opened. */
  draw: (t: number, pen: Pen) => void
  click?: (t: number) => void
}

export type SceneFactory = (stage: Stage) => Scene

/** How one cell differs from its resting state while the picture arrives. */
export type CellPose = { alpha: number; scale: number; dy: number }
type Pose = (x: number, y: number, noise: number, t: number, pose: CellPose) => void

/**
 * Turns any drawing into dots. `paint` draws in page pixels on a tiny canvas
 * with one pixel per dot, so a moving picture is just one that is repainted.
 */
export function halftone(area: Box, grid: number, paint: (ctx: CanvasRenderingContext2D, t: number) => void, arrive?: Pose) {
  const columns = max(1, ceil(area.width / grid))
  const rows = max(1, ceil(area.height / grid))
  const sheet = document.createElement('canvas')
  sheet.width = columns
  sheet.height = rows
  const ctx = sheet.getContext('2d', { willReadFrequently: true })
  const noise = Float32Array.from({ length: columns * rows }, (_, i) => random(i))
  const pose: CellPose = { alpha: 1, scale: 1, dy: 0 }

  return (t: number, pen: Pen): void => {
    if (ctx === null) return
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.clearRect(0, 0, columns, rows)
    ctx.setTransform(1 / grid, 0, 0, 1 / grid, -area.x / grid, -area.y / grid)
    paint(ctx, t)
    const { data } = ctx.getImageData(0, 0, columns, rows)
    for (let i = 0; i < noise.length; i++) {
      const alpha = data[i * 4 + 3]
      if (alpha < 18) continue
      const x = area.x + ((i % columns) + 0.5) * grid
      const y = area.y + (floor(i / columns) + 0.5) * grid
      pose.alpha = pose.scale = 1
      pose.dy = 0
      arrive?.(x, y, noise[i], t, pose)
      if (pose.alpha <= 0.02) continue
      const tone = (alpha / 255) * (0.86 + 0.26 * noise[i])
      const color = mixColors(data[i * 4], data[i * 4 + 1], data[i * 4 + 2])
      pen.dot(x, y + pose.dy, grid * min(0.511, tone * 0.5) * pose.scale, color, min(1, tone * 1.5) * pose.alpha)
    }
  }
}

/** Rows of drifting water, fading at the edges and toward the viewer. */
export function water(area: Box, color: string, t: number, pen: Pen, alpha = 1): void {
  const grid = 7.4
  const rows = floor(area.height / grid)
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i * grid < area.width; i++) {
      const u = (i * grid) / area.width
      const edge = min(1, u * 5, (1 - u) * 5)
      const streak = sin(i * 0.51 + j * 17 + t * 0.0004) + Math.cos(i * 0.11 - j * 47 - t * 0.00055) + random(i * 3 + j * 131)
      const tone = max(0, streak * 0.41) * (1 - j / rows) ** 0.6 * edge
      if (tone < 0.15) continue
      pen.dot(area.x + (i + 0.5) * grid, area.y + (j + 0.5) * grid, grid * min(0.5, tone * 0.48), color, min(1, tone * 1.3) * alpha)
    }
  }
}

export function linear(ctx: CanvasRenderingContext2D, from: [number, number], to: [number, number], ...colors: string[]) {
  const gradient = ctx.createLinearGradient(...from, ...to)
  colors.forEach((color, i) => gradient.addColorStop(i / (colors.length - 1), color))
  return gradient
}

type Fill = string | CanvasGradient

export function polygon(ctx: CanvasRenderingContext2D, points: readonly (readonly [number, number])[], fill: Fill): void {
  ctx.fillStyle = fill
  ctx.beginPath()
  points.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)))
  ctx.closePath()
  ctx.fill()
}

export function circle(ctx: CanvasRenderingContext2D, x: number, y: number, radius: number, fill: Fill): void {
  ctx.fillStyle = fill
  ctx.beginPath()
  ctx.arc(x, y, max(0, radius), 0, TAU)
  ctx.fill()
}

const PUSH_RADIUS = 94
const PUSH_FADE_MS = 270

/** The pointer parts the dots around it, and they close again once it rests. */
export class Push {
  private x = 0
  private y = 0
  private heat = 0
  private seen = false

  move(x: number, y: number): void {
    if (this.seen) this.heat = min(1, this.heat + hypot(x - this.x, y - this.y) / 260)
    this.x = x
    this.y = y
    this.seen = true
  }

  step(elapsed: number): void {
    this.heat *= exp(-elapsed / PUSH_FADE_MS)
    if (this.heat < 0.01) this.heat = 0
  }

  get resting(): boolean {
    return this.heat === 0
  }

  /** Writes where a dot at `x`, `y` should be drawn into `at`. */
  apply(x: number, y: number, at: { x: number; y: number }): void {
    at.x = x
    at.y = y
    if (this.heat === 0) return
    const offsetX = x - this.x
    const offsetY = y - this.y
    if (abs(offsetX) > PUSH_RADIUS || abs(offsetY) > PUSH_RADIUS) return
    const distance = sqrt(offsetX * offsetX + offsetY * offsetY) + 1
    if (distance > PUSH_RADIUS) return
    const force = (1 - distance / PUSH_RADIUS) ** 2 * PUSH_RADIUS * 0.55 * this.heat
    const jitter = random(x * 3.1 + y * 7.7) - 0.5
    at.x = x + force * (offsetX / distance + jitter)
    at.y = y + force * (offsetY / distance + jitter)
  }
}
