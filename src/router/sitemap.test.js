import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import router from './index'

it('lists each public static route once at its preferred URL', () => {
  const xml = readFileSync('public/sitemap.xml', 'utf8')
  const sitemap = new DOMParser().parseFromString(xml, 'application/xml')
  const urls = Array.from(sitemap.querySelectorAll('url > loc'), loc => loc.textContent)

  const paths = router.getRoutes()
    .filter(route => route.name !== 'contracts') // requires a local unlock
    .map(route => route.path.replace('/:server(gf|of)', '/of'))
    .filter(path => !path.includes(':')) // guide slugs and blueprint IDs are dynamic

  expect(urls.sort()).toEqual(paths.map(path => 'https://eve-kit.com' + path).sort())
})
