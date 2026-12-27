import { cardFaces, experienceRows } from '../data/projects'
import { getAllPosts } from './blog'
import type { BlogPostMeta } from './blog'
import { profile } from './profile'
import { varianceStarted } from './role'

/** The address links are shared under. The bare laksh.us forwards here. */
export const SITE_URL = 'https://www.laksh.us'

type Page = {
  path: string
  /** The page's own name. The home page has none. */
  title?: string
  description: string
  /** 1200 by 630. Made by scripts/share-images.mjs. */
  image: string
  imageAlt: string
  post?: BlogPostMeta
}

const list = new Intl.ListFormat('en-GB')
const share = (name: string) => `/assets/share/${name}.jpg`

const workplaces = experienceRows.flatMap(({ home }) => home?.title ?? [])
const projects = cardFaces.filter((face) => face.eyebrow === 'Project').map((face) => face.title)

const home: Page = {
  path: '/',
  description: varianceStarted ? 'MLE @ Variance | AI @ Purdue' : 'AI at Purdue',
  image: share('home'),
  imageAlt: 'The Golden Gate Bridge at sunset, drawn in dots',
}

const pelicans = 'Pelicans in flight, drawn in dots'

export const pages: readonly Page[] = [
  home,
  {
    path: '/research',
    title: 'Research',
    description: 'Papers on post-training, alignment faking and LLM agents.',
    image: share('research'),
    imageAlt: 'A striped lighthouse, drawn in dots',
  },
  {
    path: '/work',
    title: 'Work',
    description: `${list.format(workplaces)}.`,
    image: share('work'),
    imageAlt: 'A cable car climbing a San Francisco street, drawn in dots',
  },
  {
    path: '/projects',
    title: 'Projects',
    description: `${list.format([...projects.slice(0, 3), 'more'])}.`,
    image: share('projects'),
    imageAlt: 'A cable car on a San Francisco street, drawn in dots',
  },
  {
    path: '/blog',
    title: 'Posts',
    description: 'Notes on my research, internships and projects.',
    image: share('posts'),
    imageAlt: pelicans,
  },
  {
    path: '/about',
    title: 'About',
    description: 'I’m curious about machines that act on their own and the illusion of decision-making in language models.',
    image: share('about'),
    imageAlt: 'A globe with a plane, a record and a microphone around it, drawn in dots',
  },
  ...getAllPosts().map((post) => ({
    path: `/blog/${post.slug}`,
    title: post.title,
    description: post.description,
    image: post.image ?? share('posts'),
    imageAlt: pelicans,
    post,
  })),
]

export type Tag = { name: 'meta' | 'link'; attributes: Record<string, string> }

const property = (key: string, content: string): Tag => ({ name: 'meta', attributes: { property: key, content } })
const named = (key: string, content: string): Tag => ({ name: 'meta', attributes: { name: key, content } })

/** Everything a page says about itself to search engines and link previews. Unknown paths get the home page's. */
export function metadataFor(path: string): { title: string; tags: Tag[] } {
  const page = pages.find((candidate) => candidate.path === path) ?? home
  const { title, description, post } = page
  const url = SITE_URL + page.path
  const fullTitle = title === undefined ? profile.name : `${title} | ${profile.name}`

  return {
    title: fullTitle,
    tags: [
      { name: 'link', attributes: { rel: 'canonical', href: url } },
      named('description', description),
      property('og:type', post ? 'article' : 'website'),
      property('og:site_name', profile.name),
      property('og:url', url),
      // Previews show the site name beside a post, so its title stands alone.
      property('og:title', post ? post.title : fullTitle),
      property('og:description', description),
      property('og:image', SITE_URL + page.image),
      property('og:image:type', 'image/jpeg'),
      property('og:image:width', '1200'),
      property('og:image:height', '630'),
      property('og:image:alt', page.imageAlt),
      ...(post ? [property('article:published_time', post.date)] : []),
      named('twitter:card', 'summary_large_image'),
    ],
  }
}

const person = {
  '@type': 'Person',
  name: profile.name,
  url: `${SITE_URL}/`,
  sameAs: [profile.linkedin, profile.github],
  affiliation: { '@type': 'CollegeOrUniversity', name: 'Purdue University' },
  ...(varianceStarted && {
    jobTitle: 'Machine learning engineer',
    worksFor: { '@type': 'Organization', name: 'Variance', url: 'https://www.variance.com/' },
  }),
}

function structuredData({ path, title, description, image, post }: Page): object | null {
  if (path === '/') return { '@context': 'https://schema.org', ...person }
  if (!post) return null
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: title,
    description,
    datePublished: post.date,
    image: SITE_URL + image,
    url: SITE_URL + path,
    author: person,
  }
}

const escapeHtml = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

function headFor(page: Page): string {
  const { title, tags } = metadataFor(page.path)
  const data = structuredData(page)
  return [
    `<title>${escapeHtml(title)}</title>`,
    ...tags.map(({ name, attributes }) => {
      const pairs = Object.entries(attributes).map(([key, value]) => `${key}="${escapeHtml(value)}"`)
      return `<${name} data-page ${pairs.join(' ')} />`
    }),
    ...(data ? [`<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`] : []),
  ].join('\n    ')
}

const TITLE = /<title>.*?<\/title>/

/**
 * One HTML file per page, plus the sitemap. Link previews don't run the app,
 * so each address needs its tags in the file it is served.
 */
export function renderFiles(template: string): { fileName: string; source: string }[] {
  if (!TITLE.test(template)) throw new Error('index.html has no <title> to replace')
  const urls = pages.map(({ path, post }) => {
    const modified = post ? `<lastmod>${post.date}</lastmod>` : ''
    return `  <url><loc>${SITE_URL}${path}</loc>${modified}</url>`
  })
  return [
    ...pages.map((page) => ({
      fileName: `${page.path.slice(1)}/index.html`.replace(/^\//, ''),
      source: template.replace(TITLE, () => headFor(page)),
    })),
    {
      fileName: 'sitemap.xml',
      source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`,
    },
  ]
}
