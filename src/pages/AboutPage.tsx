import { keepsake } from '@/components/art/keepsakes'
import LandmarkPage from '@/components/site/LandmarkPage'

/** One entry per picture in keepsakes.ts, in the same order. */
export default function AboutPage() {
  return (
    <LandmarkPage name="about" title="About" scene={keepsake} pinned>
      <section data-entry className="lead">
        <h2>Speaking</h2>
        <p>
          Before research, there was speech and debate. I competed in extemporaneous speaking: you draw a question about
          the world, get thirty minutes to prepare, and then give a seven-minute speech. I won a national championship
          in it with the NSDA.
        </p>
        <p>
          I’ve also been a founding member of the Vancouver Debate Academy, where I coached younger speakers, and a Global
          Youth Ambassador for the Foundation for the Support of the United Nations, advising its global board on youth
          engagement.
        </p>
      </section>
      <section data-entry>
        <h2>Travel</h2>
        <p>I love traveling. I flew 107,220 miles in 2025.</p>
      </section>
      <section data-entry>
        <h2>Photography</h2>
        <p>My Fujifilm comes along. I call it “zero effort” photography.</p>
      </section>
      <section data-entry>
        <h2>Golf</h2>
        <p>I’m still working on my swing.</p>
      </section>
      <section data-entry>
        <h2>Music</h2>
        <p>I listened to 116,267 minutes of music in 2025, and I love going to concerts.</p>
      </section>
    </LandmarkPage>
  )
}
