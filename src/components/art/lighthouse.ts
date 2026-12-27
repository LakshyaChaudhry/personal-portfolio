import { easeInOut, easeOut, halftone, linear, polygon, water } from './halftone'
import type { Box, SceneFactory } from './halftone'
import { withAlpha } from './palette'

const HALF_BEAM = 0.085
const LAMP_LIT_MS = 1900
/** Clear space kept around every line of text, and how softly the light returns beyond it. */
const TEXT_MARGIN = 9
const TEXT_FEATHER = 16

/** 0 on or beside a line of text, 1 well away from all of them. */
export function clearOfText(x: number, y: number, lines: readonly Box[]): number {
  let clear = 1
  for (const line of lines) {
    const dx = Math.max(line.x - x, 0, x - line.x - line.width)
    const dy = Math.max(line.y - y, 0, y - line.y - line.height)
    clear = Math.min(clear, Math.max(0, Math.hypot(dx, dy) - TEXT_MARGIN) / TEXT_FEATHER)
  }
  return clear
}

/**
 * Research: a lighthouse. Its beam sweeps the papers and turns to the one being
 * pointed at. The light passes around the words, never through them, and the
 * paper it falls on warms up.
 */
export const lighthouse: SceneFactory = (stage) => {
  const { width, height, screen, phone, palette: c } = stage
  const base = phone ? screen * 0.37 : height * 0.86
  const tall = phone ? screen * 0.25 : Math.min(screen * 0.6, 560)
  const x = phone ? width * 0.24 : width * 0.2
  const k = tall / 100
  const lampY = base - tall * 0.86
  const reach = width * 1.1
  let angle = 0.1
  let lines: Box[] = []
  let linesAt = -Infinity
  let scrolledTo = 0

  const half = (v: number) => (8.6 - 3.7 * v) * k
  const level = (v: number) => base - 9 * k - v * tall * 0.69
  const top = level(1)

  const picture = halftone(
    { x: 0, y: 0, width, height: phone ? screen * 0.42 : height },
    phone ? 4.4 : 6.2,
    (ctx, t) => {
      const lit = easeInOut((t - LAMP_LIT_MS) / 900)
      const length = reach * easeInOut((t - LAMP_LIT_MS) / 1500)
      if (length > 1) {
        const light = ctx.createRadialGradient(x, lampY, 0, x, lampY, reach)
        light.addColorStop(0, withAlpha(c.sun, 0.95 * lit))
        light.addColorStop(0.12, withAlpha(c.sun, 0.56 * lit))
        light.addColorStop(0.5, withAlpha(c.sun, 0.36 * lit))
        light.addColorStop(1, withAlpha(c.sun, 0.16 * lit))
        const edge = (side: number) =>
          [x + Math.cos(angle + side) * length, lampY + Math.sin(angle + side) * length] as const
        polygon(ctx, [[x, lampY], edge(-HALF_BEAM), edge(HALF_BEAM)], light)
      }

      // Rocks
      const rock = [[-33, 7], [-26, -3], [-17, -5], [-11, -10], [11, -10], [18, -4], [27, -2], [36, 7]]
      polygon(ctx, rock.map(([a, b]) => [x + a * k, base + b * k] as const), linear(ctx, [x - 30 * k, 0], [x + 34 * k, 0], c.sea, c.sea, c.ink))

      // Banded tower
      for (let i = 0; i < 5; i++) {
        const [low, high] = [i / 5, (i + 1) / 5]
        const shade = i % 2 ? [c.pale, c.pale, c.mist] : [c.red, c.red, c.rust]
        polygon(
          ctx,
          [[x - half(low), level(low)], [x + half(low), level(low)], [x + half(high), level(high)], [x - half(high), level(high)]],
          linear(ctx, [x - 8 * k, 0], [x + 8 * k, 0], ...shade),
        )
      }
      ctx.fillStyle = c.ink
      ctx.fillRect(x - 1.3 * k, level(0.3) - 3 * k, 2.6 * k, 5 * k)
      ctx.fillRect(x - 1.2 * k, level(0.7) - 3 * k, 2.4 * k, 4.4 * k)
      ctx.fillRect(x - 7.6 * k, top - 2.2 * k, 15.2 * k, 2.6 * k)

      // Lamp room
      ctx.fillStyle = lit > 0.1 ? c.sun : c.mist
      ctx.fillRect(x - 4 * k, top - 11 * k, 8 * k, 9 * k)
      ctx.fillStyle = c.ink
      ctx.fillRect(x - 4.8 * k, top - 11 * k, 1.5 * k, 9 * k)
      ctx.fillRect(x + 3.3 * k, top - 11 * k, 1.5 * k, 9 * k)
      ctx.fillStyle = c.red
      ctx.beginPath()
      ctx.arc(x, top - 11 * k, 5.8 * k, Math.PI, 0)
      ctx.fill()
      ctx.fillRect(x - 0.8 * k, top - 20 * k, 1.6 * k, 5 * k)
    },
    (dotX, dotY, noise, t, pose) => {
      const clear = clearOfText(dotX, dotY, lines)
      if (dotX > x + 40 * k) {
        pose.alpha = clear
        return
      }
      const arrived = easeOut((t - 100 - (1 - dotY / base) * 1500 - noise * 250) / 700)
      pose.alpha = arrived * clear
      pose.scale = 0.3 + 0.7 * arrived
      pose.dy = (1 - arrived) * 26
    },
  )

  return {
    draw(t, pen) {
      // Text can move while fonts and layout settle, so look again now and then.
      if (t - linesAt > 1000 || t < linesAt || window.scrollY !== scrolledTo) {
        lines = stage.textLines()
        linesAt = t
        scrolledTo = window.scrollY
      }
      const target = stage.active >= 0 ? stage.entry(stage.active) : null
      const aim = target
        ? Math.atan2(target.y + target.height * 0.45 - lampY, target.x + 60 - x)
        : 0.2 + 0.26 * Math.sin(t * 0.00045)
      angle += (aim - angle) * pen.follow(270)
      water({ x: 0, y: base + 6 * k, width: width * (phone ? 0.62 : 0.42), height: phone ? 40 : 90 }, c.sea, t, pen, easeInOut(t / 900))
      picture(t, pen)
      stage.light(t < LAMP_LIT_MS + 900 ? -1 : litEntry())
    },
  }

  /** The entry whose middle is inside the beam. */
  function litEntry(): number {
    for (let i = 0; ; i++) {
      const box = stage.entry(i)
      if (box === null) return -1
      const toward = Math.atan2(box.y + box.height * 0.45 - lampY, box.x + 60 - x)
      if (Math.abs(toward - angle) < HALF_BEAM * 0.8) return i
    }
  }
}
