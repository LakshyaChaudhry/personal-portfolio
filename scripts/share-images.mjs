// Makes the pictures shown when a link to the site is shared, from the site's own artwork.
// Run it after adding a post or changing the artwork:
//
//   npm i --no-save playwright && npx playwright install chromium
//   npm run dev -- --port 5173
//   node scripts/share-images.mjs [name ...]
//
// A post uses its picture through `image` in its frontmatter.
import { createRequire } from 'node:module'

const { chromium } = createRequire(import.meta.url)('playwright')
const site = process.env.SITE ?? 'http://localhost:5173'
const only = process.argv.slice(2)
const name = 'Lakshya Chaudhry'

// Where the words go on each picture: `box` is left, top and width in pixels.
const artwork = {
  home: { path: '/' },
  research: { path: '/research', title: 'Research', box: [600, 330, 540] },
  work: { path: '/work', title: 'Work', box: [600, 400, 540] },
  projects: { path: '/work', title: 'Projects', box: [600, 400, 540] },
  about: { path: '/about', title: 'About', box: [64, 236, 500] },
  posts: { path: '/blog', title: 'Posts', box: [64, 236, 560] },
}

const css = `
  .site-nav, .social, .route { display: none !important }
  .landmark-body { visibility: hidden }
  /* The lighthouse beam leaves room for text, so take the text away altogether. */
  .research .landmark-body { display: none }
  .home .identity { bottom: 28px; top: auto }
  .home .identity h1 { font-size: 68px }
  .home .identity .role { font-size: 36px }
  .share { position: absolute; z-index: 3; font-family: var(--serif); letter-spacing: -0.03em; color: var(--ink) }
  .share h1 { font-size: 76px; line-height: 1.04; text-wrap: balance }
  .share h1.long { font-size: 52px; line-height: 1.1 }
  .share p { margin-top: 16px; font-size: 31px; line-height: 1.22; color: var(--gray); text-wrap: balance }
  .share small { display: block; margin-top: 26px; font-size: 31px; color: var(--hot) }
`

const browser = await chromium.launch()
const context = await browser.newContext({ viewport: { width: 1200, height: 630 }, colorScheme: 'light' })

const index = await context.newPage()
await index.goto(`${site}/blog`)
const posts = await index.locator('li[data-entry]').evaluateAll((entries) =>
  entries.map((entry) => ({
    slug: entry.querySelector('a').getAttribute('href').split('/').pop(),
    title: entry.querySelector('h2').textContent,
    rest: entry.querySelector('p')?.textContent,
  })),
)
await index.close()
for (const { slug, title, rest } of posts) artwork[slug] = { path: '/blog', title, rest, box: [64, 0, 560] }

const chosen = Object.entries(artwork).filter(([key]) => only.length === 0 || only.includes(key))
await Promise.all(
  chosen.map(async ([key, { path, title, rest, box }]) => {
    const page = await context.newPage()
    await page.goto(site + path)
    await page.addStyleTag({ content: css })
    if (title) {
      await page.evaluate(
        ({ title, rest, name, box: [left, top, width] }) => {
          const words = document.createElement('div')
          words.className = 'share'
          const add = (tag, text) => words.appendChild(Object.assign(document.createElement(tag), { textContent: text }))
          add('h1', title).className = title.length > 24 ? 'long' : ''
          if (rest) add('p', rest)
          add('small', name)
          document.getElementById('top').append(words)
          words.style.cssText = `left:${left}px;width:${width}px;top:${top}px`
          // No fixed height for a post: center it.
          if (top === 0) words.style.top = `${(630 - words.offsetHeight) / 2}px`
        },
        { title, rest, name, box },
      )
    }
    // Long enough for every entrance to finish.
    await page.waitForTimeout(9000)
    await page.screenshot({ path: `public/assets/share/${key}.jpg`, type: 'jpeg', quality: 86 })
    await page.close()
  }),
)
await browser.close()
