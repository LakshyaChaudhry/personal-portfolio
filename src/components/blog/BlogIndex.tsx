import { getAllPosts } from '@/content/blog'
import BlogCard from './BlogCard'

export default function BlogIndex() {
  const posts = getAllPosts()

  return (
    <>
      <h1>Posts</h1>
      <p className="post-lede">Thoughts on AI, software engineering, and more.</p>
      <section aria-label="Posts">
        {posts.map((post) => (
          <BlogCard key={post.slug} post={post} />
        ))}
        {posts.length === 0 && <p>No posts yet. Check back soon.</p>}
      </section>
    </>
  )
}
