import { clamp, easeInOut, mix } from '@/components/art/halftone'

const WAIT_MS = 550
const STOP_MS = 850
/** Stops per second, so the street never blurs past. */
const TOP_SPEED = 3.4
const LAST_SPEED = 0.06

/** Where the first climb is after `ms`, from `last` at the foot of the hill to 0 at the top. It slows at every stop. */
export function climb(ms: number, last: number): number {
  const passed = Math.max(0, ms - WAIT_MS) / STOP_MS
  if (passed >= last) return 0
  const share = passed % 1
  return last - Math.floor(passed) - mix(share, easeInOut(share), 0.8)
}

/** The cable car's place on the street. Stop 0 is the newest role, and `last` is where projects are. */
export class Ride {
  /** Where the car is, in stops. */
  place: number
  /** Where it is heading, or the stop it is passing while it climbs. */
  stop: number
  climbing: boolean
  readonly last: number
  private clock = 0
  private hurry = false

  constructor(last: number, climbs: boolean, start = 0) {
    this.last = last
    this.climbing = climbs && last > 0
    this.place = this.stop = this.climbing ? last : start
  }

  get resting(): boolean {
    return !this.climbing && this.place === this.stop
  }

  goTo(stop: number): void {
    this.climbing = this.hurry = false
    this.stop = clamp(stop, 0, this.last)
  }

  /** Ends the first climb early, at the newest role. */
  skip(): void {
    this.goTo(0)
    this.hurry = true
  }

  /** Moves on by `ms`. Infinity finishes the trip at once, for people who prefer no motion. */
  advance(ms: number): void {
    if (this.climbing) {
      this.clock += ms
      this.place = climb(this.clock, this.last)
      this.stop = Math.round(this.place)
      this.climbing = this.place > 0
      return
    }
    const left = this.stop - this.place
    const share = 1 - Math.exp(-ms / (this.hurry ? 150 : 330))
    const limit = this.hurry ? Infinity : (TOP_SPEED * ms) / 1000
    // Eases in, but never so slowly that it takes a second to cover the last pixel.
    const size = Math.min(limit, Math.max(Math.abs(left) * share, (LAST_SPEED * ms) / 1000))
    this.place = Math.abs(left) <= size ? this.stop : this.place + Math.sign(left) * size
  }
}
