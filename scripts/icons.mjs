// Makes every icon size from public/favicon.svg. Run it after changing that file:
//
//   npm i --no-save playwright && npx playwright install chromium
//   node scripts/icons.mjs
import { readFile, writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'

const { chromium } = createRequire(import.meta.url)('playwright')
const file = (name) => new URL(`../public/${name}`, import.meta.url)

const rounded = await readFile(file('favicon.svg'), 'utf8')
// Phones round the corners themselves, so home screen icons fill the square.
const square = rounded.replace(' rx="3"', '')

const browser = await chromium.launch()
const page = await browser.newPage()

async function png(svg, size) {
  await page.setViewportSize({ width: size, height: size })
  await page.setContent(`<style>body { margin: 0 } svg { display: block; width: ${size}px; height: ${size}px }</style>${svg}`)
  return page.screenshot({ omitBackground: true })
}

const tabSizes = [16, 32, 48]
const tabIcons = []
for (const size of tabSizes) tabIcons.push(await png(rounded, size))

await writeFile(file('favicon-16x16.png'), tabIcons[0])
await writeFile(file('favicon-32x32.png'), tabIcons[1])
await writeFile(file('apple-touch-icon.png'), await png(square, 180))
await writeFile(file('android-chrome-192x192.png'), await png(square, 192))
await writeFile(file('android-chrome-512x512.png'), await png(square, 512))
await browser.close()

// An .ico file is a short table of contents followed by the PNGs themselves.
const header = Buffer.alloc(6 + 16 * tabIcons.length)
header.writeUInt16LE(1, 2)
header.writeUInt16LE(tabIcons.length, 4)
let offset = header.length
tabIcons.forEach((icon, i) => {
  const entry = 6 + 16 * i
  header.writeUInt8(tabSizes[i], entry)
  header.writeUInt8(tabSizes[i], entry + 1)
  header.writeUInt16LE(1, entry + 4)
  header.writeUInt16LE(32, entry + 6)
  header.writeUInt32LE(icon.length, entry + 8)
  header.writeUInt32LE(offset, entry + 12)
  offset += icon.length
})
await writeFile(file('favicon.ico'), Buffer.concat([header, ...tabIcons]))
