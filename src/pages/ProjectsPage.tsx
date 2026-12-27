import { Link } from 'react-router-dom'
import CardLinks, { SmartLink } from '@/components/site/CardLinks'
import { cardFaces, experienceRows, programs } from '@/data/projects'

export default function ProjectsPage() {
  return (
    <>
      <Link to="/work" state={{ from: 'projects' }} className="back-arrow" aria-label="Back to Work">
        <svg viewBox="0 0 12 20" aria-hidden="true">
          <path d="M10 2 2 10l8 8" />
        </svg>
      </Link>
      <h1>Projects</h1>
      <section aria-label="Projects">
        {cardFaces
          .filter((face) => face.eyebrow === 'Project')
          .map((face) => (
            <article key={face.id}>
              <h2 className="entry-title">
                <SmartLink link={face.activation}>{face.title}</SmartLink>
              </h2>
              <p>{face.summary}</p>
              <CardLinks face={face}>
                <span>{face.tags.join(' · ')}</span>
              </CardLinks>
            </article>
          ))}
      </section>

      <section id="earlier-roles">
        <h2>Earlier roles</h2>
        {experienceRows
          .filter((row) => row.home === undefined)
          .map((row) => (
            <div className="row" key={row.id}>
              {row.title}
              <span>{row.role}</span>
              <time>{row.period}</time>
              <small>{row.tags.join(' · ')}</small>
            </div>
          ))}
      </section>

      <section id="programs">
        <h2>Education and programs</h2>
        {programs.map(({ name, detail, period }) => (
          <div className="row" key={name}>
            {name}
            <span>{detail}</span>
            <time>{period}</time>
          </div>
        ))}
      </section>
    </>
  )
}
