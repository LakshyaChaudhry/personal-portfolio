import { expect, it } from 'vitest'
import { ENTRANCE_MS, planEntrance, TEXT_AT_MS } from './bayEntrance'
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

const poseAt = (clock: number) => {
  const plan = planEntrance(scene, 1440, 657)
  return scene.map((dot, i) => {
    const pose = { dx: 0, dy: 0, alpha: 1, scale: 1 }
    plan(i, clock, pose)
    return { part: dot.part, ...pose }
  })
}

it('opens on the water, lifts the bridge out of it, and brings the sun up last', () => {
  const visible = (clock: number) =>
    new Set(poseAt(clock).filter((pose) => pose.alpha > 0.01).map((pose) => pose.part))
  expect(visible(0)).toEqual(new Set())
  expect(visible(900)).toEqual(new Set(['water']))
  expect(visible(3000)).toEqual(new Set(['water', 'land', 'bridge']))
  expect(visible(TEXT_AT_MS)).toEqual(new Set(['sun', 'water', 'land', 'bridge']))
})

it('ends the entrance with every dot in its place', () => {
  for (const pose of poseAt(ENTRANCE_MS)) {
    expect(pose.dx).toBeCloseTo(0, 6)
    expect(pose.dy).toBeCloseTo(0, 6)
    expect(pose.alpha).toBeCloseTo(1, 6)
    expect(pose.scale).toBeCloseTo(1, 6)
  }
})
