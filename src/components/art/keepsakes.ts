import { circle, easeInOut, easeOut, linear, mix, polygon, TAU } from './halftone'
import { withAlpha } from './palette'
import type { Palette } from './palette'

/** Drawn around 0, 0 in a box 100 units wide. */
export type Keepsake = (ctx: CanvasRenderingContext2D, t: number, palette: Palette) => void

const box = (ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number, fill: string | CanvasGradient) => {
  ctx.fillStyle = fill
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, r)
  ctx.fill()
}

export const microphone: Keepsake = (ctx, t, c) => {
  // Sound, leaving on both sides
  ctx.lineWidth = 1.7
  for (let i = 0; i < 4; i++) {
    const p = (t * 0.00022 + i / 4) % 1
    ctx.strokeStyle = withAlpha(c.sun, 0.75 * Math.sin(p * Math.PI))
    for (const side of [0, Math.PI]) {
      ctx.beginPath()
      ctx.arc(0, -12, 22 + p * 27, side - 0.62, side + 0.62)
      ctx.stroke()
    }
  }
  // Stand
  box(ctx, -1.6, 14, 3.2, 27, 0, linear(ctx, [-1.6, 0], [1.6, 0], c.mist, c.ink))
  ctx.fillStyle = linear(ctx, [-16, 0], [16, 0], c.sea, c.ink)
  ctx.beginPath()
  ctx.ellipse(0, 42, 17, 4.2, 0, 0, TAU)
  ctx.fill()
  ctx.strokeStyle = c.ink
  ctx.lineWidth = 2.6
  ctx.beginPath()
  ctx.arc(0, -4, 19.5, 0.32, Math.PI - 0.32)
  ctx.stroke()
  // Head
  box(ctx, -16, -40, 32, 52, 15, linear(ctx, [-16, 0], [16, 0], c.pale, c.mist, c.sea))
  ctx.save()
  ctx.beginPath()
  ctx.roundRect(-13, -37, 26, 46, 12.5)
  ctx.clip()
  ctx.fillStyle = c.ink
  ctx.fillRect(-14, -38, 28, 48)
  for (let x = -12; x <= 12; x += 4.8) box(ctx, x - 1.25, -38, 2.5, 48, 0, linear(ctx, [-13, 0], [13, 0], c.pale, c.mist))
  ctx.restore()
  box(ctx, -16.6, -16.5, 33.2, 7.4, 1.4, linear(ctx, [-16, 0], [16, 0], c.red, c.red, c.rust))
  box(ctx, -1.5, -40, 3, 24, 1, c.mist)
}

export const airplane: Keepsake = (ctx, _t, c) => {
  polygon(ctx, [[-3, -3], [-24, -31], [-14, -31], [14, -3]], c.mist)
  polygon(ctx, [[-36, -3], [-49, -20], [-41, -20], [-27, -4]], c.red)
  ctx.fillStyle = linear(ctx, [0, -9], [0, 10], c.pale, c.mist)
  ctx.beginPath()
  ctx.moveTo(-46, -4)
  ctx.lineTo(28, -9)
  ctx.quadraticCurveTo(48, -7, 48, 1)
  ctx.quadraticCurveTo(46, 8, 28, 9)
  ctx.lineTo(-30, 7)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = c.ink
  for (let x = -22; x < 26; x += 8) ctx.fillRect(x, -4, 4.4, 4.4)
  polygon(ctx, [[34, -7], [42, -5], [43, -1], [34, -1]], c.sea)
  polygon(ctx, [[-2, 3], [-28, 38], [-16, 38], [19, 4]], linear(ctx, [0, 0], [-20, 38], c.red, c.rust))
}

export const camera: Keepsake = (ctx, t, c) => {
  // Dials and shutter button
  box(ctx, 25, -31.5, 9, 5, 1, linear(ctx, [25, 0], [34, 0], c.mist, c.ink))
  box(ctx, 37, -30.5, 6, 4, 1, linear(ctx, [37, 0], [43, 0], c.pale, c.sea))
  box(ctx, 14, -29.6, 6, 3, 1, c.sun)
  // Body
  box(ctx, -48, -27, 96, 53, 5, linear(ctx, [0, -27], [0, -14], c.pale, c.mist))
  box(ctx, -48, -14, 96, 31, 0, linear(ctx, [-48, 0], [48, 0], c.ink, c.sea, c.ink))
  box(ctx, -48, 17, 96, 9, 4, linear(ctx, [0, 17], [0, 26], c.pale, c.mist))
  // Viewfinder
  box(ctx, -41, -24, 17, 8, 1.4, c.ink)
  box(ctx, -39, -22.4, 13, 4.8, 1, c.sun)
  box(ctx, 33, -23, 9, 5, 1.2, c.ink)
  // Lens
  circle(ctx, 0, 1, 26, linear(ctx, [-20, -20], [20, 22], c.pale, c.mist, c.sea))
  circle(ctx, 0, 1, 22.5, c.ink)
  circle(ctx, 0, 1, 20.6, linear(ctx, [-16, -16], [16, 16], c.mist, c.sea))
  circle(ctx, 0, 1, 18.2, c.ink)
  circle(ctx, 0, 1, 15.2, linear(ctx, [-12, -12], [12, 14], c.sea, c.rust))
  const open = 9.6 + 0.7 * Math.sin(t * 0.0011)
  const blades = Array.from({ length: 7 }, (_, i) => {
    const turn = (i / 7) * TAU + open * 0.07
    return [Math.cos(turn) * open, 1 + Math.sin(turn) * open] as const
  })
  polygon(ctx, blades, c.ink)
  // Glints
  circle(ctx, -3.6, -3.2, 2.7, c.sun)
  ctx.globalAlpha = 0.5
  circle(ctx, 2.9, 4.4, 1.2, c.sun)
  ctx.globalAlpha = 1
}

const PUTT_MS = 7000

export const golf: Keepsake = (ctx, t, c) => {
  ctx.fillStyle = linear(ctx, [-48, 12], [48, 40], c.mist, c.sea)
  ctx.beginPath()
  ctx.ellipse(0, 26, 48, 15, 0, 0, TAU)
  ctx.fill()
  ctx.fillStyle = withAlpha(c.pale, 0.55)
  ctx.beginPath()
  ctx.ellipse(-4, 22, 33, 8, 0, 0, TAU)
  ctx.fill()
  // Hole and flag
  ctx.fillStyle = c.ink
  ctx.beginPath()
  ctx.ellipse(-12, 21, 5.4, 2, 0, 0, TAU)
  ctx.fill()
  box(ctx, -13, -41, 2, 62, 0, c.ink)
  const wave = (x: number) => Math.sin(t * 0.0032 - x * 0.22) * (x / 26) * 3
  const edge = [0, 5, 10, 15, 20, 26]
  polygon(
    ctx,
    [...edge.map((x) => [-11 + x, -40 + x * 0.27 + wave(x)] as const), ...[...edge].reverse().map((x) => [-11 + x, -22 - x * 0.27 + wave(x)] as const)],
    linear(ctx, [-11, 0], [15, 0], c.red, c.sunLow),
  )
  // The ball rolls in, drops, and comes round again.
  const p = (t % PUTT_MS) / PUTT_MS
  const roll = easeOut(p / 0.5)
  const drop = easeInOut((p - 0.45) / 0.06)
  const size = 3.6 * (1 - drop) * easeInOut(p / 0.05)
  const x = mix(40, -12, roll)
  const y = 27 - 6.5 * roll - 4 * Math.sin(roll * Math.PI) * 0.6
  ctx.fillStyle = withAlpha(c.ink, 0.5)
  ctx.beginPath()
  ctx.ellipse(x + 1, y + size * 0.55, size * 1.2, size * 0.45, 0, 0, TAU)
  ctx.fill()
  circle(ctx, x, y - size * 0.4, size, c.sun)
}

export const record: Keepsake = (ctx, t, c) => {
  const turn = t * 0.0011
  const [x, y, r] = [-7, 0, 40]
  circle(ctx, x, y, r, c.ink)
  // Light held still on the turning grooves
  for (const start of [-0.95, Math.PI - 0.95]) {
    ctx.fillStyle = c.sea
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.arc(x, y, r - 2, start, start + 0.62)
    ctx.closePath()
    ctx.fill()
  }
  ctx.strokeStyle = c.mist
  ctx.lineWidth = 0.9
  for (const groove of [18.5, 24.5, 30.5, 36]) {
    ctx.globalAlpha = 0.5
    ctx.beginPath()
    ctx.arc(x, y, groove, turn, turn + TAU * 0.82)
    ctx.stroke()
  }
  ctx.globalAlpha = 1
  circle(ctx, x, y, 13, c.red)
  ctx.fillStyle = c.sun
  ctx.beginPath()
  ctx.moveTo(x, y)
  ctx.arc(x, y, 13, turn, turn + Math.PI * 0.55)
  ctx.closePath()
  ctx.fill()
  circle(ctx, x, y, 2.4, c.ink)
  // Tonearm
  const sway = Math.sin(t * 0.0008) * 0.7
  ctx.strokeStyle = c.mist
  ctx.lineWidth = 2.8
  ctx.beginPath()
  ctx.moveTo(41, -33)
  ctx.lineTo(37 + sway, 8)
  ctx.lineTo(20 + sway, 23)
  ctx.stroke()
  polygon(ctx, [[23 + sway, 17], [27 + sway, 22], [18 + sway, 29], [14 + sway, 24]], c.red)
  circle(ctx, 41, -33, 6.4, linear(ctx, [36, -38], [46, -28], c.pale, c.sea))
}
