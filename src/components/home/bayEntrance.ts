import { sunIn, WATERLINE } from './bayScene'
import type { Dot } from './bayScene'

/** The name, navigation and links start to appear here, as the last drops land. */
export const TEXT_AT_MS = 5000
/** Everything is in place. */
export const ENTRANCE_MS = 6100

/** How a dot differs from its resting state at one moment. */
export type Pose = { dy: number; alpha: number; scale: number }

const clamp = (value: number) => Math.max(0, Math.min(1, value))
const easeOut = (t: number) => 1 - (1 - t) ** 3
const easeInOut = (t: number) => t * t * (3 - 2 * t)

/** 0 to 1, fixed by position, so a redraw partway through keeps every dot in place. */
function scatter(x: number, y: number): number {
  const value = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453
  return value - Math.floor(value)
}

/**
 * The arrival: the sun rises alone, its light spreads over the water, the
 * shores come up, and then the bridge falls into place as a slow rain.
 *
 * Returns a function that writes the pose of dot `i` at `clock` ms into `pose`.
 */
export function planEntrance(dots: readonly Dot[], width: number, height: number) {
  const sun = sunIn(width, height)
  const sunTravel = WATERLINE * height - (sun.v * height - sun.radius)

  const plans = dots.map((dot) => {
    const v = dot.y / height
    const random = scatter(dot.x, dot.y)
    const fromSun = Math.abs(dot.x / width - sun.u)
    switch (dot.part) {
      case 'sun':
        return { start: 150, length: 2100 }
      case 'water':
        return { start: 1500 + fromSun * 1900 + (v - WATERLINE) * 1500 + random * 250, length: 900 }
      case 'land':
        return { start: 2500 + fromSun * 900 + random * 400, length: 1200 }
      case 'sky':
        return { start: 5200, length: 900 }
      case 'bridge': {
        // Lowest dots first, with a few late drops.
        const fromMiddle = Math.abs(dot.x / width - 0.45)
        return { start: 2900 + (1 - v) * 1000 + random * random * 900 + fromMiddle * 350, length: 1250 }
      }
    }
  })

  return (i: number, clock: number, pose: Pose): void => {
    const { y, part } = dots[i]
    const progress = clamp((clock - plans[i].start) / plans[i].length)
    pose.dy = 0
    pose.alpha = 1
    pose.scale = 1
    if (part === 'sun') {
      pose.dy = (1 - easeInOut(progress)) * sunTravel
      if (y + pose.dy > WATERLINE * height) pose.alpha = 0
    } else if (part === 'bridge') {
      pose.dy = -(1 - easeOut(progress)) * (y * 0.75 + height * 0.12)
      pose.alpha = easeInOut(clamp(progress * 2.2))
    } else {
      pose.alpha = easeInOut(progress)
      pose.scale = 0.3 + 0.7 * pose.alpha
    }
  }
}
