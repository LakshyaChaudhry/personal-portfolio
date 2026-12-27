import type { CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { tower, TOWER_HEIGHT, TOWER_LEVELS, TOWER_TOP } from '@/components/art/tower'
import LandmarkPage from '@/components/site/LandmarkPage'
import { experienceRows } from '@/data/projects'

/** Puts a role level with its opening in the tower, and brings it in as the tower reaches it. */
const beside = (index: number) => {
  const level = TOWER_LEVELS[Math.min(index, TOWER_LEVELS.length - 1)]
  return {
    '--at': `${(TOWER_TOP + TOWER_HEIGHT * level) * 100}%`,
    '--wait': `${Math.round(500 + (1 - level) * 1900)}ms`,
  } as CSSProperties
}

export default function WorkPage() {
  const roles = experienceRows.flatMap(({ id, home }) => (home === undefined ? [] : [{ id, ...home }]))
  return (
    <LandmarkPage name="work" title="Work" scene={tower}>
      <ol>
        {roles.map((role, i) => (
          <li key={role.id} data-entry style={beside(i)}>
            <h2>{role.href ? <a href={role.href}>{role.title}</a> : role.title}</h2>
            <p>
              {role.role} · <time>{role.period}</time>
            </p>
            {role.note && <p>{role.note}</p>}
          </li>
        ))}
      </ol>
      <Link className="more" to="/projects">
        Projects and earlier roles
      </Link>
    </LandmarkPage>
  )
}
