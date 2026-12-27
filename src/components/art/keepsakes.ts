import { circle, clamp, easeInOut, easeOut, halftone, linear, mix, polygon, TAU } from './halftone'
import type { SceneFactory, Stage } from './halftone'
import { withAlpha } from './palette'

/** Drawn around 0, 0 in a box 100 units wide. */
type Keepsake = (ctx: CanvasRenderingContext2D, t: number, stage: Stage, frame: Frame) => void
type Frame = { lookX: number; lookY: number; shutter: number }

const box = (ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number, fill: string | CanvasGradient) => {
  ctx.fillStyle = fill
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, r)
  ctx.fill()
}

const microphone: Keepsake = (ctx, t, { palette: c }) => {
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

const airplaneWindow: Keepsake = (ctx, t, { palette: c }) => {
  box(ctx, -31, -43, 62, 86, 27, linear(ctx, [-31, -43], [31, 43], c.pale, c.mist))
  box(ctx, -26.5, -38.5, 53, 77, 23, c.sea)
  ctx.save()
  ctx.beginPath()
  ctx.roundRect(-23.5, -35.5, 47, 71, 20)
  ctx.clip()
  ctx.clearRect(-24, -36, 48, 72)
  ctx.fillStyle = linear(ctx, [0, -36], [0, 30], withAlpha(c.mist, 0.85), withAlpha(c.mist, 0.28))
  ctx.fillRect(-24, -36, 48, 72)
  circle(ctx, 6, -5 + Math.sin(t * 0.0003) * 2, 10.5, linear(ctx, [0, -16], [0, 6], c.sun, c.sunLow))
  // Clouds slide by at two speeds
  for (let i = 0; i < 7; i++) {
    const near = i % 2
    const x = 42 - ((t * (near ? 0.007 : 0.0035) + i * 23) % 84)
    const y = near ? 23 + (i % 3) * 4 : 12 + (i % 3) * 3
    ctx.fillStyle = near ? c.pale : withAlpha(c.pale, 0.75)
    for (const [dx, dy, r] of [[-7, 1, 4.5], [0, -1.5, 6], [7, 1, 4.8]]) {
      ctx.beginPath()
      ctx.ellipse(x + dx, y + dy, r * 1.5, r, 0, 0, TAU)
      ctx.fill()
    }
  }
  polygon(ctx, [[26, 17], [-14, 11], [-17.5, 11.5], [26, 35]], linear(ctx, [0, 10], [0, 32], c.red, c.rust))
  polygon(ctx, [[-12.5, 12], [-18, 12], [-20.5, 2.5], [-18, 2.5]], c.red)
  ctx.restore()
  // Half-raised shade
  ctx.save()
  ctx.beginPath()
  ctx.roundRect(-23.5, -35.5, 47, 71, 20)
  ctx.clip()
  ctx.fillStyle = linear(ctx, [0, -36], [0, -19], c.pale, c.pale, c.mist)
  ctx.fillRect(-24, -36, 48, 15)
  ctx.restore()
}

const camera: Keepsake = (ctx, t, { palette: c }, { lookX, lookY, shutter }) => {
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
  const open = (9.6 + 0.7 * Math.sin(t * 0.0011)) * shutter
  const blades = Array.from({ length: 7 }, (_, i) => {
    const turn = (i / 7) * TAU + open * 0.07
    return [Math.cos(turn) * open, 1 + Math.sin(turn) * open] as const
  })
  polygon(ctx, blades, c.ink)
  if (open > 3) {
    circle(ctx, lookX * 6, 1 + lookY * 6, 2.7 * Math.min(1, open / 8), c.sun)
    ctx.globalAlpha = 0.5
    circle(ctx, -lookX * 4.8, 1 - lookY * 4.8, 1.2, c.sun)
    ctx.globalAlpha = 1
  }
}

const PUTT_MS = 7000

const golf: Keepsake = (ctx, t, { palette: c }) => {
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

const record: Keepsake = (ctx, t, { palette: c }) => {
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

/** One per topic on the About page, in the same order. */
const keepsakes = [microphone, airplaneWindow, camera, golf, record] as const

const SWAP_MS = 900
const SHUTTER_MS = 620

/** About: the thing being talked about. The dots shrink away and return as the next one. */
export const keepsake: SceneFactory = (stage) => {
  const { width, height, screen, phone } = stage
  const size = phone ? Math.min(width * 0.74, screen * 0.33) : Math.min(width * 0.4, height * 0.68, 620)
  const x = phone ? width * 0.5 : width * 0.74
  const y = phone ? 74 + size * 0.46 : height * 0.52
  const unit = size / 100
  const frame: Frame = { lookX: -0.6, lookY: -0.7, shutter: 1 }
  const area = { x: Math.max(0, x - size * 0.58), y: Math.max(0, y - size * 0.52), width: size * 1.16, height: size * 1.04 }
  let shown = Math.max(0, stage.active)
  let coming = shown
  let swapAt = -Infinity
  let swapped = true
  let pressedAt = -Infinity

  const picture = halftone(
    area,
    phone ? 3.1 : Math.max(4.2, size / 122),
    (ctx, t) => {
      ctx.save()
      ctx.translate(x, y)
      ctx.scale(unit, unit)
      keepsakes[shown](ctx, t, stage, frame)
      ctx.restore()
    },
    (dotX, dotY, noise, t, pose) => {
      const away = Math.hypot(dotX - x, dotY - y) / size
      const arrived = easeOut((t - away * 1700 - noise * 260) / 700)
      // Out in the first half of a swap, back in the second.
      const swap = clamp((t - swapAt) / SWAP_MS)
      const spread = noise * 0.18
      const present = swap >= 1 ? 1 : swap < 0.5 ? 1 - easeInOut((swap - spread) / 0.32) : easeInOut((swap - 0.5 - spread) / 0.32)
      pose.alpha = arrived * Math.min(1, present * 1.6)
      pose.scale = (0.2 + 0.8 * arrived) * present
    },
  )

  return {
    draw(t, pen) {
      const wanted = stage.active
      if (wanted >= 0 && wanted < keepsakes.length && wanted !== coming && swapped) {
        coming = wanted
        swapAt = t
        swapped = false
      }
      if (!swapped && t - swapAt >= SWAP_MS / 2) shown = coming
      if (t - swapAt >= SWAP_MS) swapped = true
      const share = pen.follow(170)
      const look = stage.pointer
      frame.lookX += ((look ? clamp((look.x - x) / size, -1, 1) : -0.6) - frame.lookX) * share
      frame.lookY += ((look ? clamp((look.y - y) / size, -1, 1) : -0.7) - frame.lookY) * share
      const press = (t - pressedAt) / SHUTTER_MS
      frame.shutter = press < 1 ? Math.abs(Math.cos(press * Math.PI)) : 1
      picture(t, pen)
    },
    click(t) {
      pressedAt = t
    },
  }
}
