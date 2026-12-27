import { lighthouse } from '@/components/art/lighthouse'
import CardLinks, { SmartLink } from '@/components/site/CardLinks'
import LandmarkPage from '@/components/site/LandmarkPage'
import { cardFaces } from '@/data/projects'

export default function ResearchPage() {
  return (
    <LandmarkPage name="research" title="Selected research" scene={lighthouse}>
      <ul>
        {cardFaces.map((face) => {
          const { home } = face
          if (home === undefined) return null
          const destination = [face.activation, ...face.links].find((link) => link.label === home.opens)
          return (
            <li key={face.id} data-entry>
              <h2>{destination ? <SmartLink link={destination}>{home.title}</SmartLink> : home.title}</h2>
              <p>{home.question}</p>
              <CardLinks face={face}>
                <span>{home.venue}</span>
              </CardLinks>
            </li>
          )
        })}
      </ul>
    </LandmarkPage>
  )
}
