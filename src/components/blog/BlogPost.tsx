import { useParams, Navigate } from 'react-router-dom'
import { getPost } from '@/content/blog'
import BlogLayout from './BlogLayout'

export default function BlogPost() {
  const { slug } = useParams<{ slug: string }>()
  const post = slug ? getPost(slug) : null

  if (!post) {
    return <Navigate to="/blog" replace />
  }

  const { Component, meta } = post

  return (
    <BlogLayout>
      <article>
        <header className="post-header">
          <div className="post-meta">
            <time dateTime={meta.date}>
              {new Date(meta.date + 'T00:00').toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </time>
            {meta.tags && ` · ${meta.tags.join(' · ')}`}
          </div>
          <h1 className="post-title">{meta.title}</h1>
          <p className="post-lede">{meta.description}</p>
        </header>
        <div className="prose-blog">
          <Component />
        </div>
      </article>
    </BlogLayout>
  )
}
