import { sunIn, WATERLINE } from './bayScene'
import type { Dot } from './bayScene'

/** The name, navigation and links start to appear here, as the sun settles. */
export const TEXT_AT_MS = 4900
/** Everything is in place. */
export const ENTRANCE_MS = 6000

/** How a dot differs from its resting state at one moment. */
export type Pose = { dx: number; dy: number; alpha: number; scale: number }

const clamp = (value: number) => Math.max(0, Math.min(1, value))
const easeOut = (t: number) => 1 - (1 - t) ** 3
const easeInOut = (t: number) => t * t * (3 - 2 * t)

/** 0 to 1, fixed by position, so a redraw partway through keeps every dot in place. */
function scatter(x: number, y: number): number {
  const value = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453
  return value - Math.floor(value)
}

/**
 * The arrival: the tide washes in from the left, the bridge lifts out of the
 * water behind it, and the sun comes up last.
 *
 * Returns a function that writes the pose of dot `i` at `clock` ms into `pose`.
 */
export function planEntrance(dots: readonly Dot[], width: number, height: number) {
  const sun = sunIn(width, height)
  const sunTravel = WATERLINE * height - (sun.v * height - sun.radius)

  const plans = dots.map((dot) => {
    const u = dot.x / width
    const v = dot.y / height
    const random = scatter(dot.x, dot.y)
    switch (dot.part) {
      case 'water':
        // The sine gives the leading edge of the tide an uneven line.
        return { start: 150 + u * 1700 + Math.sin(v * 60) * 110 + random * 160, length: 800, sway: 0 }
      case 'land':
        return { start: 1100 + u * 1700 + (WATERLINE - v) * 1500, length: 1100, sway: 0 }
      case 'bridge':
        return {
          start: 1300 + u * 1500 + (WATERLINE - v) * 1000 + random * 350,
          length: 1300,
          sway: (random - 0.5) * 26,
        }
      case 'sun':
        return { start: 3300, length: 1900, sway: 0 }
      case 'sky':
        return { start: 5100, length: 900, sway: 0 }
    }
  })

  return (i: number, clock: number, pose: Pose): void => {
    const { y, part } = dots[i]
    const { start, length, sway } = plans[i]
    const progress = clamp((clock - start) / length)
    pose.dx = 0
    pose.dy = 0
    pose.alpha = 1
    pose.scale = 1
    if (part === 'sun') {
      pose.dy = (1 - easeInOut(progress)) * sunTravel
      if (y + pose.dy > WATERLINE * height) pose.alpha = 0
    } else if (part === 'bridge') {
      const risen = easeOut(progress)
      pose.dx = Math.sin(progress * Math.PI) * sway
      pose.dy = (1 - risen) * (WATERLINE * height - y)
      pose.alpha = easeInOut(clamp(progress * 3))
      pose.scale = 0.45 + 0.55 * risen
    } else {
      pose.alpha = easeInOut(progress)
      pose.scale = 0.3 + 0.7 * pose.alpha
    }
  }
}
