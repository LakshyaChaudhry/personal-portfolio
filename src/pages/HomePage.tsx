import { useState } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import HalftoneBay from '@/components/home/HalftoneBay'
import { profile } from '@/content/profile'
import { varianceStarted } from '@/content/role'
import { entrancePhase } from '@/lib/entrance'

// The homepage used to hold every section. Links to those sections still work.
const movedSections: Readonly<Record<string, string>> = {
  '#research': '/research',
  '#work': '/work',
  '#about': '/about',
  '#projects': '/projects',
}

export default function HomePage() {
  // Coming back from another page: a short fade instead of the entrance.
  const [returning] = useState(() => entrancePhase() === 'done')
  const moved = movedSections[useLocation().hash]
  if (moved !== undefined) return <Navigate to={moved} replace />

  return (
    <div className={returning ? 'home returning' : 'home'}>
      <HalftoneBay />
      <main className="identity">
        <h1>{profile.name}</h1>
        <p className="role">
          {varianceStarted ? (
            <>
              <span>
                MLE <i>@</i> <Link to="/work">Variance</Link>
              </span>
              <b aria-hidden="true">|</b>
              <span>
                AI <i>@</i> Purdue
              </span>
            </>
          ) : (
            'AI at Purdue'
          )}
        </p>
        <div className="social">
          <a href={profile.email}>Email</a>
          <a href={profile.linkedin}>LinkedIn</a>
          <a href={profile.github}>GitHub</a>
          <a href={profile.x}>X</a>
        </div>
      </main>
    </div>
  )
}
