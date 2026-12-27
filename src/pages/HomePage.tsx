import { Link, Navigate, useLocation } from 'react-router-dom'
import Hero from '@/components/home/Hero'
import CardLinks, { SmartLink } from '@/components/site/CardLinks'
import { cardFaces, experienceRows } from '@/data/projects'

export default function HomePage() {
  // The previous homepage had a #projects section. Keep old links to it working.
  if (useLocation().hash === '#projects') return <Navigate to="/projects" replace />

  return (
    <>
      <Hero />
      <main className="column" id="bio">
        <p className="bio">
          I study how language models learn and when they hide what they know. At Purdue, I work on
          reinforcement learning for agents that plan many steps ahead.
        </p>

        <section id="research">
          <h2>Selected research</h2>
          {cardFaces.map((face) => {
            const { home } = face
            if (home === undefined) return null
            const destination = [face.activation, ...face.links].find((link) => link.label === home.opens)
            return (
              <article key={face.id}>
                <h3>{destination ? <SmartLink link={destination}>{home.title}</SmartLink> : home.title}</h3>
                <p>{home.question}</p>
                <CardLinks face={face}>
                  <span>{home.venue}</span>
                </CardLinks>
              </article>
            )
          })}
        </section>

        <section id="work">
          <h2>Work</h2>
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

        <section id="about">
          <h2>Elsewhere</h2>
          <p>I love traveling with my Fujifilm. I call it “zero effort” photography.</p>
        </section>
      </main>
    </>
  )
}
