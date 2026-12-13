// Check VitePress clean URLs against the rendered IDs, including relative cross-page links.
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { URL } from 'node:url'

const root = resolve(process.argv[2] ?? 'docs/.vitepress/dist')
const origin = 'https://docs.invalid'
const pages = new Map()
for (const file of readdirSync(root, { recursive: true })) {
  if (!file.endsWith('.html')) continue
  const path =
    '/' +
    file
      .replaceAll('\\', '/')
      .replace(/\.html$/, '')
      .replace(/(^|\/)index$/, '$1')
  const html = readFileSync(resolve(root, file), 'utf8')
  const ids = new Set(Array.from(html.matchAll(/<[^>]+?\sid="([^"]+)"/g), (m) => m[1]))
  pages.set(path, { html, ids })
}

const broken = []
let crossPage = 0
for (const [page, { html }] of pages) {
  for (const [, href] of html.matchAll(/<a\s[^>]*?\bhref="([^"]*#[^"]+)"/g)) {
    const target = new URL(href, origin + page)
    // JSON Pointer fragments address schema data, not HTML elements.
    if (target.origin !== origin || target.pathname.endsWith('.json')) continue
    if (target.pathname !== page) crossPage++
    if (!pages.get(target.pathname)?.ids.has(decodeURIComponent(target.hash.slice(1)))) {
      broken.push(`${page} → ${href}`)
    }
  }
}
assert.ok(crossPage > 0, 'No cross-page fragment links found')
assert.equal(broken.length, 0, broken.join('\n'))
console.log(`Verified ${crossPage} cross-page fragment links`)
