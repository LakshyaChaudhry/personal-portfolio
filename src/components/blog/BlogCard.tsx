import { Link } from 'react-router-dom'
import type { BlogPostMeta } from '@/content/blog'

export default function BlogCard({ post }: { post: BlogPostMeta }) {
  return (
    <article>
      <h2 className="entry-title">
        <Link to={`/blog/${post.slug}`}>{post.title}</Link>
      </h2>
      <p>{post.description}</p>
      <div className="links">
        <span>
          <time dateTime={post.date}>
            {new Date(post.date + 'T00:00').toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'short',
              day: 'numeric',
            })}
          </time>
          {post.tags && ` · ${post.tags.join(' · ')}`}
        </span>
      </div>
    </article>
  )
}
