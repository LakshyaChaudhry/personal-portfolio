/**
 * Draws nothing itself: turns a canvas size and theme into the list of dots
 * that make up the halftone Golden Gate. Same size and theme, same dots.
 */
export type Dot = {
  readonly x: number
  readonly y: number
  readonly size: number
  readonly alpha: number
  readonly color: string
  /** Fixed per-dot offset (-0.5 to 0.5) so a push does not look uniform. */
  readonly jitter: number
  /** What the dot belongs to. The parts arrive at different times on load. */
  readonly part: Part
}

export type Part = 'sun' | 'sky' | 'land' | 'water' | 'bridge'

type Palette = Record<
  'ink' | 'red' | 'rust' | 'sea' | 'mist' | 'sun' | 'sunLow',
  string
>

const day: Palette = {
  ink: '#1c282d',
  red: '#af412d',
  rust: '#682d29',
  sea: '#345461',
  mist: '#819d9e',
  sun: '#ed7746',
  sunLow: '#e75d34',
}

const night: Palette = {
  ink: '#fff1cd',
  red: '#ff9568',
  rust: '#f8c290',
  sea: '#92b6d5',
  mist: '#7198b7',
  sun: '#ffdda0',
  sunLow: '#ffbc80',
}

const { abs, cos, exp, hypot, max, min, sin } = Math

const ridge = (x: number) =>
  sin(x * 28) * 0.016 + sin(x * 67) * 0.008 + cos(x * 108) * 0.005 + sin(x * 201) * 0.004

const birds = [
  [0.454, 0.301],
  [0.489, 0.266],
  [0.513, 0.32],
] as const

/** Where the bay meets the shore, as a share of the height. */
export const WATERLINE = 0.816

/** Center of the sun, as shares of the width and height, and its radius in pixels. */
export function sunIn(W: number, H: number) {
  const narrow = isNarrow(W, H)
  return { u: narrow ? 0.837 : 0.811, v: narrow ? 0.378 : 0.407, radius: min(0.165 * H, 0.103 * W) }
}

const isNarrow = (W: number, H: number) => W / H < 1.55

/** `W` and `H` are CSS pixels. Coordinates `u` and `v` run 0 to 1 across them. */
export function buildScene(W: number, H: number, dark: boolean): Dot[] {
  if (W <= 0 || H <= 0) return []
  const { ink, red, rust, sea, mist, sun, sunLow } = dark ? night : day
  const grid = max(3.1, min(W / 192, H / 70))
  const dots: Dot[] = []

  // Seeded generator. The order of calls is part of the picture.
  let seed = 83
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647

  const narrow = isNarrow(W, H)
  const leftTower = narrow ? 0.188 : 0.222
  const rightTower = narrow ? 0.686 : 0.665
  const towers = [
    [leftTower, 0.121, 0.831],
    [rightTower, 0.338, 0.82],
  ] as const
  const { u: sunX, v: sunY, radius: sunRadius } = sunIn(W, H)

  for (let j = 0; j * grid < H; j++) {
    for (let i = 0; i * grid < W; i++) {
      const x = (i + 0.45) * grid
      const y = (j + 0.5) * grid
      const u = x / W
      const v = y / H
      const random = rand()
      let tone = 0
      let color = ink
      let part: Part = 'sky'

      // Sun, and stars at night
      if (hypot(x - sunX * W, y - sunY * H) / sunRadius < 1) {
        tone = 0.91 + random * 0.12
        color = v < sunY ? sun : sunLow
        part = 'sun'
      } else if (dark && random < 0.009) {
        tone = 0.5
      }

      // Far and near shores
      const far =
        0.742 + 0.036 * sin(u * 13) + ridge(u) + 0.013 * cos(u * 41) - 0.12 * exp(-(((u - 0.945) / 0.105) ** 2))
      if (v > far && v < WATERLINE) {
        tone = 0.27 + 0.42 * random + 1.1 * (v - far)
        color = mist
        part = 'land'
      }
      const near = 0.82 - 0.195 * exp(-(((u - 1) / 0.16) ** 2)) + 0.45 * ridge(u * 2)
      if (v > near && v < WATERLINE) {
        tone = 0.53 + 0.48 * random
        color = sea
        part = 'land'
      }

      // Water, with reflections of the sun and towers
      if (v > WATERLINE) {
        part = 'water'
        const fade = (1 - v) / 0.184
        const shine = abs(u - sunX) < 0.025 + 0.09 * rand()
        const streak = sin(i * 0.51 + j * 17) + cos(i * 0.11 - j * 47) + random
        tone = max(0, streak * 0.41) * fade ** 0.6
        color = shine ? sun : sea
        if (abs(u - leftTower) < 0.012 + rand() * 0.029 || abs(u - rightTower) < 0.009 + rand() * 0.022) {
          tone += fade * 0.36 * rand()
          color = rand() > 0.5 ? rust : sea
        }
      }

      // Cable, hangers and deck
      if (u < 0.991) {
        const span = (u - leftTower) / (rightTower - leftTower)
        const deck = 0.696 + 0.058 * span
        const cable =
          span < 0
            ? 0.139 + 0.548 * (1 - (1 + span * 1.85) ** 2)
            : span < 1
              ? 0.139 + 0.212 * span + 1.6 * span * (1 - span)
              : 0.351 + 0.432 * (1 - ((u - 0.989) / (0.989 - rightTower)) ** 2)
        const fromCable = (abs(v - cable) * H) / grid
        if (fromCable < 1.02) {
          tone = 1.07 - 0.54 * fromCable
          color = rust
          part = 'bridge'
        }
        if (v > cable && v < deck && i % 3 === 0) {
          tone = 0.58
          color = red
          part = 'bridge'
        }
        if (abs(v - deck) * H < grid * 1.25) {
          tone = 1.02
          color = v < deck ? red : ink
          part = 'bridge'
        }
      }

      for (const [center, top, bottom] of towers) {
        const z = (v - top) / (bottom - top)
        if (z < 0 || z >= 1) continue
        const across = ((u - center) * W) / grid
        const half = (center === leftTower ? 2.35 : 1.7) + z * 0.4
        const leg = abs(abs(across) - half) < 1.04
        const brace = abs(across) < half && abs(((z * 7.4 + 0.25) % 1) - 0.5) < 0.106
        if (leg || brace) {
          tone = 1.08
          color = across < 0 ? red : rust
          part = 'bridge'
        }
        if (z > 0.955 && abs(across) < half + 1.4) {
          tone = 1.1
          color = ink
          part = 'bridge'
        }
      }

      // Headland on the left
      const hill = 0.396 + (narrow ? 2.94 : 2.13) * u + ridge(u * 1.35) + 0.055 * sin(39 * u)
      if (v > hill && v < 0.825 && u < leftTower - 0.036) {
        tone = 0.53 + random * 0.52 + min(0.32, v - hill)
        color = random + v - hill > 0.72 ? ink : sea
        part = 'land'
      }

      for (const [birdX, birdY] of birds) {
        const wing = abs(x - birdX * W) / grid
        if (wing < 2.3 && abs((y - birdY * H) / grid + wing * 0.53) < 0.63) {
          tone = 0.76
          color = ink
          part = 'sky'
        }
      }

      if (tone > 0.15) {
        dots.push({
          x,
          y,
          jitter: rand() - 0.5,
          alpha: min(1, tone * 1.32),
          size: grid * min(0.511, tone * 0.48),
          color,
          part,
        })
      }
    }
  }
  return dots
}
