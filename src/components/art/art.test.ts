import { expect, it } from 'vitest'
import { experienceRows } from '@/data/projects'
import { clearOfText } from './lighthouse'
import { TOWER_LEVELS } from './tower'

it('keeps the lighthouse beam off the text and lets it return beyond', () => {
  const lines = [{ x: 100, y: 50, width: 200, height: 20 }]
  expect(clearOfText(150, 60, lines)).toBe(0)
  expect(clearOfText(150, 76, lines)).toBe(0)
  expect(clearOfText(150, 90, lines)).toBeGreaterThan(0)
  expect(clearOfText(150, 120, lines)).toBe(1)
  expect(clearOfText(150, 60, [])).toBe(1)
})

it('has an opening in the tower for every role', () => {
  const roles = experienceRows.filter((row) => row.home !== undefined)
  expect(roles.length).toBeLessThanOrEqual(TOWER_LEVELS.length)
  // Variance adds one more once it is announced.
  expect(TOWER_LEVELS.length).toBeGreaterThanOrEqual(5)
})
