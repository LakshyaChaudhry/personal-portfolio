import CardLinks, { SmartLink } from '@/components/site/CardLinks'
import { cardFaces } from '@/data/projects'

export default function ResearchPage() {
  return (
    <>
      <h1>Selected research</h1>
      <section aria-label="Papers">
        {cardFaces.map((face) => {
          const { home } = face
          if (home === undefined) return null
          const destination = [face.activation, ...face.links].find((link) => link.label === home.opens)
          return (
            <article key={face.id}>
              <h2 className="entry-title">
                {destination ? <SmartLink link={destination}>{home.title}</SmartLink> : home.title}
              </h2>
              <p>{home.question}</p>
              <CardLinks face={face}>
                <span>{home.venue}</span>
              </CardLinks>
            </article>
          )
        })}
      </section>
    </>
  )
}
