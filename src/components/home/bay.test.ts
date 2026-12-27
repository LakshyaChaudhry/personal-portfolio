import { expect, it } from 'vitest'
import { BayMotion } from './bayMotion'
import { buildScene } from './bayScene'

const scene = buildScene(1440, 657, false)

function pushed() {
  const motion = new BayMotion(scene)
  motion.push(320, 300, 94)
  return motion
}

it('draws the same dots for the same size and theme', () => {
  expect(scene.length).toBeGreaterThan(3000)
  expect(buildScene(1440, 657, false)).toEqual(scene)
  expect(buildScene(0, 0, false)).toEqual([])
})

it('moves only the dots near the pointer', () => {
  const motion = pushed()
  motion.step(1000 / 60)
  const moved = scene.filter((_, i) => motion.dx[i] !== 0 || motion.dy[i] !== 0)
  expect(moved.length).toBeGreaterThan(20)
  expect(moved.every((dot) => Math.hypot(dot.x - 320, dot.y - 300) <= 94)).toBe(true)
})

it('matches the reference spring at 60 Hz and lands in the same place at 144 Hz', () => {
  const at60 = pushed()
  const at144 = pushed()
  const index = scene.findIndex((dot) => Math.hypot(dot.x - 320, dot.y - 300) < 30)

  // The per-frame rule from the prototype, started from the same push.
  const probe = pushed()
  probe.step(1000 / 60)
  let d = probe.dx[index]
  let v = d
  for (let i = 0; i < 11; i++) {
    v = (v - 0.067 * d) * 0.81
    d += v
  }

  for (let i = 0; i < 12; i++) at60.step(1000 / 60)
  for (let i = 0; i < 28.8; i++) at144.step(i < 28 ? 1000 / 144 : (0.8 * 1000) / 144)
  expect(at60.dx[index]).toBeCloseTo(d, 3)
  expect(at144.dx[index]).toBeCloseTo(d, 3)
})

it('settles completely and reports it, so the frame loop can stop', () => {
  const motion = pushed()
  let frames = 1
  while (motion.step(1000 / 60)) frames++
  expect(frames).toBeLessThan(180)
  expect(motion.dx.every((value) => value === 0)).toBe(true)
  expect(motion.dy.every((value) => value === 0)).toBe(true)
})

it('rains the bridge in from above, then leaves every dot in its place', () => {
  const motion = new BayMotion(scene)
  motion.startRain(657, 0)
  scene.forEach((dot, i) => {
    if (dot.bridge) expect(dot.y + motion.dy[i]).toBeLessThan(0)
    else expect(motion.dy[i]).toBe(0)
  })
  let elapsed = 1000 / 60
  while (motion.step(1000 / 60)) elapsed += 1000 / 60
  expect(elapsed).toBeGreaterThan(1200)
  expect(elapsed).toBeLessThan(3500)
  expect(motion.dy.every((value) => value === 0)).toBe(true)
})

it('resumes the rain at the same point after a redraw', () => {
  const running = new BayMotion(scene)
  running.startRain(657, 0)
  for (let i = 0; i < 50; i++) running.step(1000 / 60)
  const redrawn = new BayMotion(scene)
  redrawn.startRain(657, running.rainClock)
  const airborne = scene.map((_, i) => i).filter((i) => redrawn.dy[i] < -20)
  expect(airborne.length).toBeGreaterThan(100)
  for (const i of airborne) expect(redrawn.dy[i]).toBeCloseTo(running.dy[i], 1)
})
