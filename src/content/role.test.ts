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

it('leaves Variance out when switched off', async () => {
  expect(await load('false')).toEqual({ varianceStarted: false, companies: others })
})

it('puts Variance first in Work on a release', async () => {
  expect(await load('')).toEqual({ varianceStarted: true, companies: ['Variance', ...others] })
})
