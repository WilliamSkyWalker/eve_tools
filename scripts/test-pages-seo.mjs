// Start the built application with "wrangler pages dev dist" before running
// "node --test scripts/test-pages-seo.mjs". Vite preview does not run Functions.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Window } from 'happy-dom'

const server = process.env.EVE_PAGES_URL || 'http://127.0.0.1:8788'
const origin = 'https://eve-kit.com'
const window = new Window({ settings: { disableCSSFileLoading: true, disableJavaScriptEvaluation: true } })

async function documentAt(path, type = 'text/html') {
  const response = await fetch(new URL(path, server), { redirect: 'manual' })
  assert.equal(response.status, 200, path)
  return new window.DOMParser().parseFromString(await response.text(), type)
}

function assertCanonical(doc, url) {
  assert.deepEqual(Array.from(doc.querySelectorAll('head link[rel="canonical"]'), el => el.getAttribute('href')), [url])
  assert.equal(doc.querySelector('meta[property="og:url"]')?.content, url)
}

test('each sitemap URL serves a self-canonical in the first HTTP response', async () => {
  const sitemap = await documentAt('/sitemap.xml', 'application/xml')
  const locations = Array.from(sitemap.querySelectorAll('loc'), el => el.textContent)
  assert.ok(locations.includes(origin + '/of/market'))
  for (const url of locations) {
    assert.equal(new URL(url).origin, origin)
    assertCanonical(await documentAt(new URL(url).pathname), url)
  }
})

test('market titles identify the server and route variants retain the preferred URL', async () => {
  const paths = [
    ['/gf/market', '/of/market', '国服'],
    ['/of/market/?type=34', '/of/market', '世界服'],
    ['/gf/market/ore', '/of/market/ore', '矿石价值'],
    ['/gf/guides/example', '/of/guides/example', 'example'],
    ['/blueprint/123', '/blueprint/123', '123'],
  ]
  for (const [path, target, titlePart] of paths) {
    const doc = await documentAt(path)
    assertCanonical(doc, origin + target)
    assert.ok(doc.title.includes(titlePart), doc.title)
  }
})

test('the SPA fallback does not declare unrelated URLs canonical', async () => {
  const doc = await documentAt('/of/missing-tool')
  assert.equal(doc.querySelector('link[rel="canonical"]'), null)
})
