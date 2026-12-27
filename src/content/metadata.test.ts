import { expect, it } from 'vitest'
import { getAllPosts } from './blog'
import { metadataFor, pages, renderFiles, SITE_URL } from './metadata'

const files = new Map(
  renderFiles('<head><title>x</title></head>').map(({ fileName, source }) => [fileName, source]),
)

it('gives every page its own file, title, description and address', () => {
  expect(files.size).toBe(pages.length + 1)
  for (const { path, description } of pages) {
    const html = files.get(path === '/' ? 'index.html' : `${path.slice(1)}/index.html`)
    expect(html).toContain(`<meta data-page property="og:url" content="${SITE_URL}${path}" />`)
    expect(html?.match(/<title>/g)).toHaveLength(1)
    expect(description).not.toBe('')
  }
  expect(new Set(pages.map(({ path }) => metadataFor(path).title)).size).toBe(pages.length)
})

it('has the picture for every page', () => {
  const pictures = Object.keys(import.meta.glob('/public/assets/share/*.jpg'))
  for (const { image } of pages) expect(pictures).toContain(`/public${image}`)
})

it('lists every published post in the sitemap', () => {
  for (const { slug } of getAllPosts()) expect(files.get('sitemap.xml')).toContain(`<loc>${SITE_URL}/blog/${slug}</loc>`)
})

it('escapes text from posts', () => {
  const [post] = getAllPosts()
  const original = post.title
  const page = pages.find(({ path }) => path === `/blog/${post.slug}`)
  if (!page?.post) throw new Error('missing post page')
  page.post.title = page.title = 'A "quoted" </script> & more'
  const html = renderFiles('<title>x</title>').find(({ fileName }) => fileName.includes(post.slug))?.source ?? ''
  page.post.title = page.title = original
  expect(html).toContain('content="A &quot;quoted&quot; &lt;/script&gt; &amp; more"')
  expect(html.match(/<\/script>/g)).toHaveLength(1)
})

it('falls back to the home page for an unknown address', () => {
  expect(metadataFor('/nope')).toEqual(metadataFor('/'))
})
