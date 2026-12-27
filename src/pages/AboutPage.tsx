import { globe } from '@/components/art/globe'
import LandmarkPage from '@/components/site/LandmarkPage'

/** Each marked phrase brings its icon forward. Keep them in the order of `icons` in globe.ts. */
export default function AboutPage() {
  return (
    <LandmarkPage name="about" title="About" scene={globe}>
      <p>
        I found my footing in <span data-entry>speech and debate</span> as a founding member of the Vancouver Debate
        Academy. I competed in extemporaneous speaking, won a national championship, and eventually returned to coach the
        very event that gave me a voice.
      </p>
      <p>
        I love <span data-entry>traveling</span> and practicing what I call{' '}
        <span data-entry>“zero-effort photography”</span> on my Fujifilm. I’m an{' '}
        <span data-entry>avid music listener</span>, frequent concertgoer, and an{' '}
        <span data-entry>increasingly impatient golfer</span> who’s convinced he’s one adjustment away.
      </p>
      <p>
        As a kid, I found something magical about building things that made people’s lives a little easier. Today, I’m
        curious about machines that act on their own and the illusion of decision-making in language models.
      </p>
      <p>
        I hope that curiosity continues to lead me into unfamiliar territory, and that I spend much of my life being a
        beginner at something.
      </p>
    </LandmarkPage>
  )
}
