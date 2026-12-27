import { clamp, easeInOut, easeOut, halftone, random, TAU } from './halftone'
import type { Pen, SceneFactory } from './halftone'
import { airplane, camera, golf, microphone, record } from './keepsakes'
import type { Keepsake } from './keepsakes'
import { isLand } from './landMask'

const LEAN = 0.41
const RING_TILT = -0.3

/** In the order the phrases appear in AboutPage. */
export const icons: readonly Keepsake[] = [microphone, airplane, camera, record, golf]

/** About: a turning globe, with what Laksh loves in orbit around it. Pointing at a phrase brings its icon forward. */
export const globe: SceneFactory = (stage) => {
  const { width, height, screen, phone, palette: c } = stage
  const radius = phone ? Math.min(width * 0.21, screen * 0.115) : Math.min(width * 0.138, height * 0.245)
  const x = phone ? width * 0.5 : width * 0.735
  const y = phone ? screen * 0.245 : height * 0.53
  const grid = radius / (phone ? 25 : 34)
  const ring = { wide: radius * (phone ? 1.72 : 1.62), deep: radius * 0.62 }
  const iconSize = radius * (phone ? 0.62 : 0.6)
  const lift = icons.map(() => 0)
  let orbit = 0.55
  let shift = { x: 0, y: 0, alpha: 1, hide: false }

  const cells: { u: number; v: number; z: number; noise: number }[] = []
  for (let j = -radius; j <= radius; j += grid) {
    for (let i = -radius; i <= radius; i += grid) {
      const [u, v] = [i / radius, j / radius]
      const d = u * u + v * v
      if (d < 1) cells.push({ u, v, z: Math.sqrt(1 - d), noise: random(i * 3.7 + j * 91.3) })
    }
  }

  const drawIcon = icons.map((icon, i) => {
    const box = iconSize * 1.62
    return halftone({ x: -box / 2, y: -box / 2, width: box, height: box }, phone ? 1.9 : 2.6, (ctx, t) => {
      const scale = (iconSize / 100) * (1 + lift[i] * 0.5) * (0.92 + 0.12 * Math.sin(orbit + (i * TAU) / icons.length))
      ctx.save()
      ctx.scale(scale, scale)
      icon(ctx, t, c)
      ctx.restore()
    })
  })

  return {
    draw(t, pen) {
      const spin = -1.15 + t * 0.00024
      if (stage.active >= 0) {
        // Bring the icon being pointed at round to the front right, the short way.
        const gap = 0.45 - orbit - (stage.active * TAU) / icons.length
        orbit += (gap - Math.round(gap / TAU) * TAU) * pen.follow(420)
      } else orbit += pen.follow(1000) * 0.2
      lift.forEach((value, i) => (lift[i] = value + (Number(stage.active === i) - value) * pen.follow(170)))

      const place = (angle: number) => {
        const [a, b] = [Math.cos(angle) * ring.wide, Math.sin(angle) * ring.deep]
        return {
          x: x + a * Math.cos(RING_TILT) - b * Math.sin(RING_TILT),
          y: y + a * Math.sin(RING_TILT) + b * Math.cos(RING_TILT),
          front: Math.sin(angle) > 0,
        }
      }
      const behind = (dotX: number, dotY: number) => Math.hypot(dotX - x, dotY - y) < radius * 1.02
      const shifted: Pen = {
        follow: pen.follow,
        dot(dotX, dotY, size, color, alpha = 1) {
          if (shift.hide && behind(dotX + shift.x, dotY + shift.y)) return
          pen.dot(dotX + shift.x, dotY + shift.y, size, color, alpha * shift.alpha)
        },
      }
      const spots = icons.map((_, i) => place(orbit + (i * TAU) / icons.length))
      const drawIcons = (front: boolean) =>
        spots.forEach((spot, i) => {
          if (spot.front !== front) return
          const arrived = easeOut((t - 1900 - i * 170) / 900)
          shift = { x: spot.x, y: spot.y + (1 - arrived) * 18, alpha: arrived, hide: !front }
          drawIcon[i](t, shifted)
        })

      // The path the icons follow, broken where an icon sits on it
      const steps = phone ? 90 : 132
      const path = easeInOut((t - 1300) / 1300)
      const drawPath = (front: boolean) => {
        for (let i = 0; i < steps * path; i++) {
          const spot = place(orbit + (i / steps) * TAU)
          if (spot.front !== front || (!front && behind(spot.x, spot.y))) continue
          const room = Math.min(...spots.map((s) => Math.hypot(s.x - spot.x, s.y - spot.y)))
          pen.dot(spot.x, spot.y, phone ? 0.9 : 1.35, c.mist, clamp((room - iconSize * 0.62) / 14) * 0.9)
        }
      }

      drawPath(false)
      drawIcons(false)
      for (const { u, v, z, noise } of cells) {
        const arrived = easeOut((t - 100 - (u + 1) * 420 - noise * 500) / 800)
        if (arrived <= 0) continue
        const east = u * Math.cos(LEAN) + v * Math.sin(LEAN)
        const north = u * Math.sin(LEAN) - v * Math.cos(LEAN)
        const light = clamp(-u * 0.45 - v * 0.5 + z * 0.72)
        const land = isLand(Math.asin(clamp(north, -1, 1)), Math.atan2(east, z) - spin)
        const color = land ? (light > 0.32 ? c.red : c.rust) : light > 0.5 ? c.mist : c.sea
        pen.dot(x + u * radius, y + v * radius, grid * (land ? 0.5 : 0.17 + 0.16 * (1 - light)) * (0.3 + 0.7 * arrived), color, arrived)
      }
      drawPath(true)
      drawIcons(true)
    },
  }
}
