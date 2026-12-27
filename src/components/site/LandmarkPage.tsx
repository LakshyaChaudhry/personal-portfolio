import type { ReactNode } from 'react'
import PageArt from '@/components/art/PageArt'
import type { SceneFactory } from '@/components/art/halftone'
import ThemeToggle from './ThemeToggle'

type Props = {
  /** Picks the layout in tide.css. */
  name: 'research' | 'work' | 'posts' | 'about'
  title: string
  scene: SceneFactory
  pinned?: boolean
  children: ReactNode
}

/** A page with one moving picture and one short list. The nav already names it, so the heading is for screen readers. */
export default function LandmarkPage({ name, title, scene, pinned, children }: Props) {
  return (
    <main className={`landmark ${name}`}>
      <PageArt scene={scene} pinned={pinned} />
      <h1 className="sr-only">{title}</h1>
      <div className="landmark-body">{children}</div>
      <ThemeToggle />
    </main>
  )
}
