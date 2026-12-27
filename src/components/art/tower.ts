import { circle, easeOut, halftone, linear, polygon } from './halftone'
import type { SceneFactory } from './halftone'
import { withAlpha } from './palette'

/** Where the tower stands, as shares of the page height. WorkPage lines its rows up with these. */
export const TOWER_TOP = 0.13
export const TOWER_HEIGHT = 0.84
/** The middle of each opening, top to bottom, as shares of the tower. */
export const TOWER_LEVELS = [0.1, 0.27, 0.44, 0.61, 0.86] as const
export const TOWER_BUILD_MS = 1900

const DECK = 0.735
const openings = [[0, 0.185], [0.185, 0.355], [0.355, 0.525], [0.525, DECK], [DECK, 0.985]] as const

/**
 * Work: the bridge comes in from the left edge and ends at one tower, with a
 * role beside each opening. The opening lights up for the role being pointed at.
 */
export const tower: SceneFactory = (stage) => {
  const { width, height, phone, palette: c } = stage
  const x = phone ? width * 0.2 : width * 0.33
  const top = height * TOWER_TOP
  const tall = height * TOWER_HEIGHT
  const wide = phone ? width * 0.075 : Math.min(width * 0.042, tall * 0.1)
  const glow = openings.map(() => 0)
  let follow = 0

  const y = (v: number) => top + v * tall
  const half = (v: number) => wide * (1 + 0.3 * v)
  const leg = (v: number) => wide * (0.3 + 0.035 * Math.floor(v * 5.9))
  /** The main cable, from the tower top down and away to the left. */
  const cable = (at: number) => {
    const p = (x - half(0) - at) / (x * 1.28)
    return y(DECK * 0.93 * (1 - (1 - p) ** 2))
  }

  const picture = halftone(
    { x: 0, y: 0, width: Math.min(width, x + wide * 6), height },
    phone ? 4.2 : 5.6,
    (ctx, t) => {
      // Cable and hangers
      const outer = x - half(0) - wide * 0.2
      ctx.strokeStyle = withAlpha(c.red, 0.62)
      ctx.lineWidth = phone ? 2.4 : 3
      const gap = phone ? 13 : 28
      for (let at = outer - gap; at > 0; at -= gap) {
        ctx.beginPath()
        ctx.moveTo(at, cable(at))
        ctx.lineTo(at, y(DECK))
        ctx.stroke()
      }
      ctx.strokeStyle = c.rust
      ctx.lineWidth = phone ? 6 : 9
      ctx.beginPath()
      ctx.moveTo(x - half(0), cable(x - half(0)))
      for (let at = x - half(0); at > -20; at -= 10) ctx.lineTo(at, cable(at))
      ctx.stroke()

      openings.forEach(([from, to], i) => {
        glow[i] += (Number(stage.active === i) - glow[i]) * follow
        if (glow[i] < 0.02) return
        ctx.globalAlpha = glow[i] * 0.85
        ctx.fillStyle = c.sun
        ctx.fillRect(x - half(from), y(from), half(from) * 2, y(to) - y(from))
        ctx.globalAlpha = 1
      })

      // Legs, stepping wider toward the water
      for (const side of [-1, 1]) {
        for (let i = 0; i < 12; i++) {
          const [from, to] = [i / 12, (i + 1.05) / 12]
          const thick = leg(from) / 2
          const [a, b] = [x + side * half(from), x + side * half(to)]
          polygon(ctx, [[a - thick, y(from)], [a + thick, y(from)], [b + thick, y(to)], [b - thick, y(to)]], linear(ctx, [a - thick, 0], [a + thick, 0], c.red, c.red, c.rust))
        }
      }
      // Struts
      ;[0.012, 0.185, 0.355, 0.525].forEach((v, i) => {
        const reach = half(v) + leg(v) / 2
        const thick = tall * (0.026 + i * 0.004)
        ctx.fillStyle = linear(ctx, [0, y(v) - thick / 2], [0, y(v) + thick], c.red, c.rust)
        ctx.fillRect(x - reach, y(v) - thick / 2, reach * 2, thick * 1.35)
      })
      // Cross bracing below the deck
      ctx.strokeStyle = c.rust
      ctx.lineWidth = wide * 0.13
      const [high, low] = [DECK + 0.035, 0.96]
      ctx.beginPath()
      ctx.moveTo(x - half(high), y(high))
      ctx.lineTo(x + half(low), y(low))
      ctx.moveTo(x + half(high), y(high))
      ctx.lineTo(x - half(low), y(low))
      ctx.stroke()
      // Deck, fading out just past the tower
      const end = x + wide * (phone ? 2.2 : 3.4)
      ;[c.red, c.ink].forEach((color, i) => {
        ctx.fillStyle = linear(ctx, [x + wide, 0], [end, 0], color, withAlpha(color, 0))
        ctx.fillRect(0, y(DECK) + i * tall * 0.013, end, tall * 0.013)
      })
      // Pier and beacon
      ctx.fillStyle = c.ink
      ctx.fillRect(x - half(1) - wide * 0.5, y(0.975), half(1) * 2 + wide, tall * 0.025)
      ctx.globalAlpha = 0.45 + 0.55 * Math.sin(t * 0.0022) ** 2
      circle(ctx, x, y(-0.024), wide * 0.16, c.sun)
      ctx.globalAlpha = 1
    },
    (dotX, dotY, noise, t, pose) => {
      // The tower goes up first, then the span runs out from it.
      const fromTower = Math.max(0, x - wide * 1.8 - dotX) / x
      const start = fromTower > 0 ? TOWER_BUILD_MS * 0.75 + fromTower * 1100 : (1 - (dotY - top) / tall) * TOWER_BUILD_MS
      const arrived = easeOut((t - start - noise * 300) / 650)
      pose.alpha = arrived
      pose.scale = 0.35 + 0.65 * arrived
      pose.dy = (1 - arrived) * (fromTower > 0 ? 0 : -30)
    },
  )

  return {
    draw(t, pen) {
      follow = pen.follow(130)
      picture(t, pen)
    },
  }
}
