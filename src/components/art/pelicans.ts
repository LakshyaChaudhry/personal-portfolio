import { easeInOut, easeOut, halftone, linear, polygon, TAU } from './halftone'
import type { SceneFactory } from './halftone'
import type { Palette } from './palette'

type Bird = { x: number; y: number; size: number }

const flock: readonly Bird[] = [
  { x: 0.63, y: 0.66, size: 0.8 },
  { x: 0.72, y: 0.5, size: 0.95 },
  { x: 0.8, y: 0.345, size: 1.12 },
  { x: 0.89, y: 0.47, size: 0.86 },
  { x: 0.945, y: 0.63, size: 0.7 },
]
const phoneFlock: readonly Bird[] = [
  { x: 0.2, y: 0.3, size: 0.62 },
  { x: 0.5, y: 0.2, size: 0.8 },
  { x: 0.8, y: 0.27, size: 0.6 },
]

/** `lift` runs from -1 (wing down) to 1 (up). `tip` is the same for the hand, which trails behind. */
function wing(ctx: CanvasRenderingContext2D, shoulder: number, length: number, lift: number, tip: number, color: string) {
  const elbowX = shoulder - length * 0.16
  const elbowY = -4 - length * 0.5 * lift
  const tipX = elbowX - length * 0.5
  const tipY = elbowY - length * 0.62 * tip
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.moveTo(shoulder + 9, -4)
  ctx.quadraticCurveTo(shoulder + 6, elbowY - 3, elbowX + 4, elbowY - 3)
  ctx.quadraticCurveTo(elbowX - length * 0.2, tipY - 2, tipX, tipY)
  ctx.quadraticCurveTo(elbowX - length * 0.22, tipY + (elbowY - tipY) * 0.75 + 8, elbowX - 11, elbowY + 11)
  ctx.quadraticCurveTo(shoulder - 13, 2, shoulder - 15, 1)
  ctx.closePath()
  ctx.fill()
}

function pelican(ctx: CanvasRenderingContext2D, c: Palette, x: number, y: number, size: number, lift: number, tip: number) {
  const oval = (ox: number, oy: number, rx: number, ry: number, turn: number) => {
    ctx.beginPath()
    ctx.ellipse(ox, oy, rx, ry, turn, 0, TAU)
    ctx.fill()
  }
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(size, size)
  ctx.rotate(-0.13)
  wing(ctx, 6, 50, lift * 0.95 + 0.1, tip + 0.12, c.mist)
  ctx.fillStyle = linear(ctx, [0, -9], [0, 9], c.sea, c.ink)
  oval(0, 0, 23, 7.8, -0.06)
  polygon(ctx, [[-18, -4], [-36, -3], [-35, 4], [-17, 5]], c.ink)
  ctx.fillStyle = c.pale
  oval(22, -5, 8, 5.4, -0.5)
  oval(27, -9.5, 5.6, 4.8, 0)
  polygon(ctx, [[30, -12.5], [58, -4], [57, -1.8], [42, 0.5], [29, -5.5]], c.sun)
  wing(ctx, 0, 62, lift, tip, c.sea)
  ctx.restore()
}

/** Posts: brown pelicans fly in together, then glide beside the list, beating their wings now and then. */
export const pelicans: SceneFactory = ({ width, height, screen, phone, palette }) => {
  const scale = phone ? width * 0.0026 : Math.min(width * 0.00125, 1.9)
  // On a phone the sky above the list is clear. Elsewhere the list fills the left, so they climb in beside it.
  const from = phone ? { left: 0.75, below: 0.3 } : { left: 0.07, below: 0.95 }
  const picture = halftone(
    { x: 0, y: 0, width, height: phone ? screen * 0.42 : height },
    phone ? 3 : 4.2,
    (ctx, t) => {
      ;(phone ? phoneFlock : flock).forEach((bird, i) => {
        const arrived = easeOut((t - i * 170) / 2900)
        const time = t * 0.001 + i * 1.7
        const effort = Math.max(easeInOut((Math.sin(time * 0.5 - i * 0.4) + 0.5) * 1.4), 1 - arrived)
        const beat = (lag: number) => Math.sin(time * 4.4 - lag) * effort * 0.85 + 0.55 - effort * 0.3
        const x = bird.x * width - (1 - arrived) * width * from.left + Math.sin(time * 0.5) * 9
        const y = bird.y * screen + (1 - arrived) * screen * from.below + Math.sin(time * 0.8) * 8
        pelican(ctx, palette, x, y, scale * bird.size, beat(0), beat(0.9))
      })
    },
  )
  return { draw: picture }
}
