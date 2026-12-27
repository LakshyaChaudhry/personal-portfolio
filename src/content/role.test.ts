import { afterEach, expect, it, vi } from 'vitest'

afterEach(() => {
  vi.unstubAllEnvs()
  vi.resetModules()
})

async function load(override: string) {
  vi.stubEnv('VITE_VARIANCE_STARTED', override)
  vi.resetModules()
  const { varianceStarted } = await import('./role')
  const { experienceRows } = await import('../data/projects')
  return { varianceStarted, companies: experienceRows.flatMap((row) => row.home?.title ?? []) }
}

const others = ['Purdue University', 'Cisco AI Defense', 'Cambridge AI Safety Hub', 'TrustCircle']

it('leaves Variance out of a release until the start is confirmed', async () => {
  expect(await load('')).toEqual({ varianceStarted: false, companies: others })
})

it('puts Variance first in Work once started', async () => {
  expect(await load('true')).toEqual({ varianceStarted: true, companies: ['Variance', ...others] })
})
