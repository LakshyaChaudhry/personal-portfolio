import { expect, it } from 'vitest'
import { climb, Ride } from './ride'

const run = (ride: Ride, ms: number) => {
  for (let passed = 0; passed < ms; passed += 16) ride.advance(16)
}

it('climbs from the foot of the hill through every stop to the newest role', () => {
  const ride = new Ride(5, true)
  const passed = [ride.stop]
  for (let i = 0; i < 600 && ride.climbing; i++) {
    const before = ride.place
    ride.advance(16)
    expect(ride.place).toBeLessThanOrEqual(before)
    if (ride.stop !== passed[passed.length - 1]) passed.push(ride.stop)
  }
  expect(passed).toEqual([5, 4, 3, 2, 1, 0])
  expect(ride.resting).toBe(true)
})

it('takes a few seconds', () => {
  expect(climb(4000, 5)).toBeGreaterThan(0)
  expect(climb(5000, 5)).toBe(0)
})

it('can be skipped, and then ridden back down', () => {
  const ride = new Ride(5, true)
  run(ride, 1000)
  ride.skip()
  run(ride, 1500)
  expect(ride.place).toBe(0)
  ride.goTo(5)
  run(ride, 4000)
  expect(ride.place).toBe(5)
  ride.goTo(9)
  expect(ride.stop).toBe(5)
})

it('goes straight to a stop picked during the climb', () => {
  const ride = new Ride(5, true)
  run(ride, 1000)
  ride.goTo(2)
  run(ride, 3000)
  expect(ride.place).toBe(2)
})

it('starts at the newest role when it does not climb, and arrives at once without motion', () => {
  const ride = new Ride(4, false)
  expect(ride.place).toBe(0)
  ride.goTo(3)
  ride.advance(Infinity)
  expect(ride.place).toBe(3)
})
