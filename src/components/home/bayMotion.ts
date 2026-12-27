import type { Dot } from './bayScene'

// One 60 Hz frame of the spring is
//   v' = (v - STIFFNESS * d) * DAMPING
//   d' = d + v'
// which is a 2x2 matrix M acting on (d, v). M has complex eigenvalues
// r * e^(±iθ), so M^s has a closed form for any fractional s. That keeps the
// motion identical on 60, 120 and 144 Hz screens and after dropped frames.
const STIFFNESS = 0.067
const DAMPING = 0.81
const FRAME_MS = 1000 / 60

const M_DD = 1 - STIFFNESS * DAMPING
const M_DV = DAMPING
const M_VD = -STIFFNESS * DAMPING
const M_VV = DAMPING
const DECAY = Math.sqrt(M_DD * M_VV - M_DV * M_VD)
const COS = (M_DD + M_VV) / (2 * DECAY)
const THETA = Math.acos(COS)
const SIN = Math.sin(THETA)

const MAX_SPEED = 22
const REST = 0.3

const clampSpeed = (value: number) => Math.max(-MAX_SPEED, Math.min(MAX_SPEED, value))

/** Displacement and velocity for every dot, in typed arrays reused each frame. */
export class BayMotion {
  readonly dots: readonly Dot[]
  readonly dx: Float32Array
  readonly dy: Float32Array
  private readonly vx: Float32Array
  private readonly vy: Float32Array

  constructor(dots: readonly Dot[]) {
    this.dots = dots
    this.dx = new Float32Array(dots.length)
    this.dy = new Float32Array(dots.length)
    this.vx = new Float32Array(dots.length)
    this.vy = new Float32Array(dots.length)
  }

  /** Pushes the dots near a point away from it. Dots outside `radius` are untouched. */
  push(x: number, y: number, radius: number): void {
    const { dots, vx, vy } = this
    for (let i = 0; i < dots.length; i++) {
      const dot = dots[i]
      const offsetX = dot.x - x
      const offsetY = dot.y - y
      const squared = offsetX * offsetX + offsetY * offsetY
      if (squared > radius * radius) continue
      const distance = Math.sqrt(squared) + 1
      const force = (1 - distance / radius) ** 2 * radius * 0.105
      vx[i] = clampSpeed(vx[i] * 0.66 + force * (offsetX / distance + dot.jitter))
      vy[i] = clampSpeed(vy[i] * 0.66 + force * (offsetY / distance + dot.jitter - 0.32))
    }
  }

  /** Advances the springs by `elapsed` milliseconds. Returns false once everything is at rest. */
  step(elapsed: number): boolean {
    const { dx, dy, vx, vy } = this
    const s = elapsed / FRAME_MS
    const scale = DECAY ** s
    const b = (scale * Math.sin(s * THETA)) / SIN
    const a = scale * Math.cos(s * THETA) - b * COS
    const dd = a + (b * M_DD) / DECAY
    const dv = (b * M_DV) / DECAY
    const vd = (b * M_VD) / DECAY
    const vv = a + (b * M_VV) / DECAY

    let moving = false
    for (let i = 0; i < dx.length; i++) {
      const x = dx[i]
      const y = dy[i]
      const speedX = vx[i]
      const speedY = vy[i]
      if (x === 0 && y === 0 && speedX === 0 && speedY === 0) continue
      dx[i] = dd * x + dv * speedX
      dy[i] = dd * y + dv * speedY
      vx[i] = vd * x + vv * speedX
      vy[i] = vd * y + vv * speedY
      if (Math.abs(dx[i]) + Math.abs(dy[i]) + Math.abs(vx[i]) + Math.abs(vy[i]) < REST) {
        dx[i] = dy[i] = vx[i] = vy[i] = 0
      } else {
        moving = true
      }
    }
    return moving
  }
}
