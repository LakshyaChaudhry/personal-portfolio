import { circle, clamp, easeInOut, easeOut, halftone, linear, polygon, random } from './halftone'
import type { SceneFactory } from './halftone'
import type { Palette } from './palette'
import { SHORT } from './mountArt'
import { withAlpha } from './palette'

/** Shares of the page: where the street crosses the middle, how far apart stops are, and how steep it is. The page hangs the roles from these. */
export const STREET = { middle: 0.58, shortMiddle: 0.5, gap: 0.3, slope: 0.19 } as const

type Ctx = CanvasRenderingContext2D

/** 146 by 80 at size 1, standing on `x`, `y`. */
function drawCar(ctx: Ctx, c: Palette, x: number, y: number, turn: number, size: number) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(turn)
  ctx.scale(size, size)
  const rect = (a: number, b: number, w: number, h: number, r: number, fill: string | CanvasGradient) => {
    ctx.fillStyle = fill
    ctx.beginPath()
    ctx.roundRect(a, b, w, h, r)
    ctx.fill()
  }
  // Clears the houses behind the open end
  ctx.globalCompositeOperation = 'destination-out'
  rect(-73, -81, 146, 81, 8, '#000')
  ctx.globalCompositeOperation = 'source-over'
  polygon(ctx, [[70, -25], [170, -46], [170, -4], [70, -21]], linear(ctx, [70, 0], [170, 0], withAlpha(c.sun, 0.42), withAlpha(c.sun, 0)))
  // Roof
  rect(-50, -79, 100, 8, 3, linear(ctx, [0, -79], [0, -71], c.pale, c.mist))
  rect(-70, -72, 140, 7, 3, c.ink)
  // Closed cabin
  rect(-6, -65, 70, 53, 2, linear(ctx, [-6, 0], [64, 0], c.red, c.red, c.rust))
  for (let i = 0; i < 4; i++) rect(-0.5 + i * 16, -60, 12.5, 22, 2, c.sun)
  rect(-6, -34, 70, 4, 0, c.pale)
  // Open end, with the grip and its driver
  for (const a of [-66, -48, -30, -12]) rect(a, -65, 3.6, 40, 0, c.rust)
  rect(-66, -31, 60, 19, 2, linear(ctx, [-66, 0], [-6, 0], c.rust, c.red))
  rect(-66, -28, 60, 3.6, 0, c.pale)
  rect(-41, -52, 3, 24, 0, c.ink)
  circle(ctx, -57, -40, 4, c.ink)
  rect(-60.5, -36, 7, 10, 2, c.ink)
  // Step, wheels and headlamp
  rect(-70, -12, 140, 5, 1, c.ink)
  for (const a of [-44, -26, 26, 44]) circle(ctx, a, -4, 6, c.ink)
  circle(ctx, 67, -23, 4.4, c.sun)
  ctx.restore()
}

/** A row house standing on the street. `up` runs from 0 to 1 as it rises, and the same `seed` is always the same house. */
function drawHouse(ctx: Ctx, c: Palette, seed: number, x: number, w: number, street: (x: number) => number, up: number) {
  if (up <= 0) return
  const tone = random(seed * 3.3)
  const [left, right] = [street(x), street(x + w)]
  const top = Math.min(left, right) - w * (1.25 + random(seed * 7.1) * 0.5) * up
  ctx.globalAlpha = 0.36
  polygon(ctx, [[x + 1.5, top], [x + w - 1.5, top], [x + w - 1.5, right], [x + 1.5, left]], tone < 0.34 ? c.pale : tone < 0.67 ? c.mist : c.sea)
  if (seed % 3 !== 1) polygon(ctx, [[x, top + 1], [x + w / 2, top - w * 0.36], [x + w, top + 1]], tone < 0.5 ? c.rust : c.ink)
  else {
    ctx.fillStyle = c.ink
    ctx.fillRect(x, top - w * 0.07, w, w * 0.1)
  }
  ctx.globalAlpha = 0.53
  for (const [row, column] of [[0, 0.18], [0, 0.58], [1, 0.18], [1, 0.58]]) {
    const lit = row === 0 && column < 0.3 && (seed * 7) % 5 === 0
    ctx.fillStyle = lit ? c.sun : c.ink
    ctx.fillRect(x + w * column, top + w * (0.2 + row * 0.44), w * 0.22, w * 0.27)
  }
  ctx.globalAlpha = 1
}

/** What the picture needs to know about the ride. See src/lib/ride.ts. */
export type Rider = {
  readonly place: number
  /** Set by the picture. Call it after moving the car while motion is off. */
  redraw: () => void
}

/** Work: a cable car on a San Francisco street. The car holds the middle while the street, and the roles along it, come past. */
export const cableCar =
  (rider: Rider): SceneFactory =>
  (stage) => {
    const { width, height, screen, phone, palette: c } = stage
    const area = phone ? screen * 0.41 : height
    const short = window.matchMedia(SHORT).matches
    const size = phone ? width * 0.0036 : clamp(Math.min(width / 1440, height / 800), short ? 0.36 : 0.7, 1.3) * 2.5
    const gap = phone ? width * 0.7 : width * STREET.gap
    const house = phone ? width * 0.19 : gap / 3.4
    const middle = width / 2
    const base = phone ? area * 0.86 : height * (short ? STREET.shortMiddle : STREET.middle)
    /** The rooftops fade out before they reach the nav. */
    const navEnds = short ? 40 : clamp(screen * 0.047, 24, 44) + 28
    const thick = phone ? 5 : 8
    const street = (x: number) => base - (x - middle) * STREET.slope
    rider.redraw = stage.redraw

    return {
      draw: halftone({ x: 0, y: 0, width, height: area }, phone ? 3.3 : 5, (ctx, t) => {
        // The houses stand further back than the roles, so they pass more slowly. Newer is uphill, to the right.
        const shift = rider.place * gap * 0.62
        const first = Math.floor((-house - middle - shift) / house)
        for (let i = 0; i * house < width + house * 3; i++) {
          const seed = (((first + i) % 997) + 997) % 997
          drawHouse(ctx, c, seed, middle + (first + i) * house + shift, house, street, easeOut((t - 150 - i * 55) / 750))
        }
        const paved = width * 1.05 * easeInOut((t - 50) / 1000)
        for (const [offset, color, line] of [[thick * 0.42, c.ink, thick], [thick * 1.33, c.red, thick * 0.66]] as const) {
          ctx.strokeStyle = color
          ctx.lineWidth = line
          ctx.beginPath()
          ctx.moveTo(-10, street(-10) + offset)
          ctx.lineTo(paved, street(paved) + offset)
          ctx.stroke()
        }
        const sway = Math.sin(rider.place * 14) * 0.004
        drawCar(ctx, c, middle, base, sway - Math.atan(STREET.slope), size)
      }, (_x, y, _noise, _t, pose) => {
        pose.alpha = clamp((y - navEnds) / 36)
      }),
    }
  }
