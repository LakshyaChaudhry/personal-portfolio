import { Link } from 'react-router-dom'
import { experienceRows } from '@/data/projects'

export default function WorkPage() {
  return (
    <>
      <h1>Work</h1>
      <section aria-label="Roles">
        {experienceRows.map(({ id, home }) =>
          home === undefined ? null : (
            <div className="row" key={id}>
              {home.href ? <a href={home.href}>{home.title}</a> : home.title}
              <span>{home.role}</span>
              <time>{home.period}</time>
              {home.note && <small>{home.note}</small>}
            </div>
          ),
        )}
        <div className="links more">
          <Link to="/projects">Projects and earlier roles</Link>
        </div>
      </section>
    </>
  )
}
