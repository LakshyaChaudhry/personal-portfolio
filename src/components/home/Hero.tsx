import { Link } from 'react-router-dom'
import SiteNav from '@/components/site/SiteNav'
import { profile } from '@/content/profile'
import { varianceStarted } from '@/content/role'
import HalftoneBay from './HalftoneBay'

export default function Hero() {
  return (
    <header className="hero" id="home">
      <SiteNav />
      <HalftoneBay />
      <div className="identity">
        <h1>{profile.name}</h1>
        <p className="role">
          {varianceStarted ? (
            <>
              ML <i>@</i> <Link to="/#work">Variance</Link>
            </>
          ) : (
            'AI at Purdue'
          )}
        </p>
        <div className="social">
          <a href={profile.email} aria-label="Email">[@]</a>
          <a href={profile.linkedin} aria-label="LinkedIn">[in]</a>
          <a href={profile.github} aria-label="GitHub">[gh]</a>
          <a href={profile.x} aria-label="X">[x]</a>
        </div>
      </div>
      <Link className="next" to="/#bio" aria-label="Read more" />
    </header>
  )
}
