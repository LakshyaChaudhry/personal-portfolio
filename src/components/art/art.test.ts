import { expect, it } from 'vitest'
import { clearOfText } from './lighthouse'
import { isLand } from './landMask'
import { blendPalettes, day, night } from './palette'

it('keeps the lighthouse beam off the text and lets it return beyond', () => {
  const lines = [{ x: 100, y: 50, width: 200, height: 20 }]
  expect(clearOfText(150, 60, lines)).toBe(0)
  expect(clearOfText(150, 76, lines)).toBe(0)
  expect(clearOfText(150, 90, lines)).toBeGreaterThan(0)
  expect(clearOfText(150, 120, lines)).toBe(1)
  expect(clearOfText(150, 60, [])).toBe(1)
})

it('knows land from sea, all the way round the globe', () => {
  const at = (latitude: number, longitude: number) => isLand((latitude * Math.PI) / 180, (longitude * Math.PI) / 180)
  expect(at(40, -100)).toBe(true) // Nebraska
  expect(at(22, 79)).toBe(true) // India
  expect(at(0, -150)).toBe(false) // Pacific
  expect(at(22, 79 + 720)).toBe(true)
  expect(at(90, 180)).toBe(at(90, -180))
})

it('fades every color from day to night and ends exactly on it', () => {
  const palette = { ...day }
  blendPalettes(palette, day, night, 0.5)
  expect(palette.ink).toBe('#8e8d7d')
  blendPalettes(palette, day, night, 1)
  expect(palette).toEqual(night)
})
