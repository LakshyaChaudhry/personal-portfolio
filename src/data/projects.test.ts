import { expect, it } from 'vitest'
import { cardFaces, experienceRows } from './projects'

function face(id: string) {
  const found = cardFaces.find((item) => item.id === id)
  if (!found) throw new Error(`missing face '${id}'`)
  return found
}

it('exposes the catalog faces in research-then-date order', () => {
  expect(cardFaces.map((item) => item.id)).toEqual([
    'res-rl-or-data',
    'res-beyond-lie-detection',
    'res-sample-whitebox-af',
    'res-colm',
    'proj-distill',
    'proj-synthbench',
    'proj-signal',
    'proj-2',
    'proj-1',
  ])

  expect(experienceRows.map((row) => row.id)).toEqual([
    'exp-variance',
    'exp-purdue',
    'exp-0',
    'exp-mars',
    'exp-1',
    'exp-2',
    'exp-3',
    'exp-4',
  ])

  expect(experienceRows.find((row) => row.id === 'exp-purdue')).toEqual({
    id: 'exp-purdue',
    title: 'Purdue University',
    role: 'Undergraduate Researcher',
    period: '2026 – Present',
    tags: ['Advised by Dr. Ruqi Zhang'],
    home: {
      title: 'Purdue University',
      role: 'Undergraduate researcher',
      period: '2026–present',
      note: 'Long-horizon agentic RL with Prof. Ruqi Zhang',
    },
  })

  const grpo = face('res-rl-or-data')
  expect(grpo.activation).toEqual({
    label: 'Writeup',
    href: '/blog/rl-or-data',
    external: false,
  })
  expect(grpo.links).toEqual([
    { label: 'Paper', href: 'https://arxiv.org/abs/2610.25812', external: true },
    { label: 'Code', href: 'https://github.com/LakshyaChaudhry/rl-or-data', external: true },
  ])
  expect(grpo.title).toBe('Is it RL or Data? A Controlled Comparison of GRPO and Rejection-Sampling Fine-Tuning')
  expect(grpo.summary).toContain('10.9 points')
  expect(grpo.summary).toContain('about 30%')
  expect(grpo.status).toEqual({ label: 'Preprint', tone: 'sky' })
  expect(grpo.tags).toEqual(['GRPO', 'RFT', 'Post-training', 'Qwen3'])

  expect(face('res-beyond-lie-detection').activation.href).toBe('/blog/beyond-lie-detection')
  expect(face('res-sample-whitebox-af').activation.href).toBe('/blog/beyond-lie-detection')
  expect(face('res-beyond-lie-detection').summary).toContain('+28% AUROC')
  expect(face('res-beyond-lie-detection').summary).toContain('+33% AUPRC')
  expect(face('res-beyond-lie-detection').status).toEqual({
    label: 'ICML 2026 TAIGR Workshop \u2014 accepted',
    tone: 'accepted',
  })
  expect(face('res-sample-whitebox-af').status).toEqual({
    label: 'ICML 2026 Mechanistic Interpretability Workshop \u2014 accepted',
    tone: 'accepted',
  })

  const colm = face('res-colm')
  expect(colm.title).toBe("Don't Make the LLM Read the Graph: Make the Graph Think")
  expect(colm.summary).toBe(
    'Investigating whether belief graphs improve LLM cooperation in Hanabi across 3,000+ trials and four model families. Identified "Planner Defiance", a novel failure mode where LLMs override correct graph recommendations.',
  )
  expect(colm.activation.label).toBe('Paper')
  expect(colm.activation.href).toBe('https://arxiv.org/abs/2604.23057')
  expect(colm.links).toHaveLength(0)
  expect(colm.status).toEqual({ label: 'Preprint', tone: 'sky' })

  const signal = face('proj-signal')
  expect(signal.activation.label).toBe('Writeup')
  expect(signal.activation.href).toBe('/blog/signal-ai-coach')
  expect(signal.links).toHaveLength(0)

  expect(cardFaces.map((item) => item.tags.length)).toEqual([4, 4, 4, 4, 4, 4, 4, 4, 4])
  expect(JSON.stringify(cardFaces)).not.toMatch(/student|Purdue/i)
  expect(JSON.stringify(experienceRows)).not.toMatch(/\bstudent\b/i)
})

it('gives the homepage four papers with their own venues and links', () => {
  const papers = cardFaces.filter((item) => item.home)
  expect(papers.map((item) => item.home?.venue)).toEqual([
    'Preprint · 2026',
    'ICML 2026 · TAIGR Workshop',
    'ICML 2026 · Mechanistic Interpretability Workshop',
    'Preprint · 2026',
  ])
  expect(face('res-beyond-lie-detection').links[0]?.href).toBe('https://openreview.net/forum?id=ZqavrFZsZm')
  expect(face('res-sample-whitebox-af').links[0]?.href).toBe('https://openreview.net/forum?id=DwISGjooDa')
})
