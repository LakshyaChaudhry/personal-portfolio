import { Link } from 'react-router-dom'
import { pelicans } from '@/components/art/pelicans'
import LandmarkPage from '@/components/site/LandmarkPage'
import { getAllPosts } from '@/content/blog'

const month = new Intl.DateTimeFormat('en-US', { year: 'numeric', month: 'short', timeZone: 'UTC' })

/** "Main title: the rest" and "Question? The rest" become a title and a quieter second line. */
function splitTitle(title: string): [string, string?] {
  const [, first, mark, rest] = /^(.+?)([?:]) (.+)$/.exec(title) ?? []
  return first === undefined ? [title] : [mark === '?' ? `${first}?` : first, rest]
}

export default function BlogIndex() {
  return (
    <LandmarkPage name="posts" title="Posts" scene={pelicans}>
      <ul>
        {getAllPosts().map((post) => {
          const [title, rest] = splitTitle(post.title)
          return (
            <li key={post.slug} data-entry>
              <time dateTime={post.date}>{month.format(new Date(post.date))}</time>
              <div>
                <h2>
                  <Link to={`/blog/${post.slug}`} aria-label={post.title}>
                    {title}
                  </Link>
                </h2>
                {rest && <p>{rest}</p>}
              </div>
            </li>
          )
        })}
      </ul>
    </LandmarkPage>
  )
}
