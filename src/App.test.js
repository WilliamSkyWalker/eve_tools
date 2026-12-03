import { readFileSync } from 'node:fs'
import { mount, flushPromises } from '@vue/test-utils'
import { createPinia } from 'pinia'
import { nextTick } from 'vue'
import { createMemoryHistory, createRouter, START_LOCATION } from 'vue-router'
import { expect, it } from 'vitest'
import App from './App.vue'
import appRouter from './router'
import { useSettingsStore } from './stores/settings'

function expectHead(path, title) {
  const url = 'https://eve-kit.com' + path
  const links = document.head.querySelectorAll('link[rel="canonical"]')
  expect(links).toHaveLength(1)
  expect(links[0].href).toBe(url)
  expect(document.head.querySelectorAll('title')).toHaveLength(1)
  expect(document.title).toBe(title)
  expect(document.head.querySelector('meta[property="og:url"]').content).toBe(url)
}

it('preserves the initial response while routing, then updates the head on navigation and locale changes', async () => {
  const originalHead = document.head.innerHTML
  const originalLang = document.documentElement.lang
  const template = readFileSync('index.html', 'utf8')
  document.head.innerHTML = new DOMParser().parseFromString(template, 'text/html').head.innerHTML
  // Model the response for a direct Serenity market visit before the Vue chunk loads.
  const market = '/of/market'
  const initialTitle = '吉他市场价格查询 · 国服 | EVE Kit'
  document.title = initialTitle
  const canonical = document.head.querySelector('[data-page-canonical]')
  canonical.rel = 'canonical'
  canonical.href = 'https://eve-kit.com' + market
  const ogUrl = document.head.querySelector('[data-page-url]')
  ogUrl.setAttribute('property', 'og:url')
  ogUrl.content = canonical.href

  const history = createMemoryHistory()
  history.push('/gf/market')
  let finishLoading
  const pendingMarket = new Promise(resolve => { finishLoading = resolve })
  const router = createRouter({
    history,
    routes: appRouter.options.routes.map(route => route.name === 'market'
      ? { ...route, component: () => pendingMarket }
      : route),
  })
  const pinia = createPinia()
  const settings = useSettingsStore(pinia)
  settings.setLocale('zh')
  const wrapper = mount(App, {
    global: { plugins: [pinia, router], stubs: { AppHeader: true, RouterView: true } },
  })
  try {
    await flushPromises()
    expect(router.currentRoute.value).toBe(START_LOCATION)
    expectHead(market, initialTitle)

    finishLoading({ render: () => null })
    await router.isReady()
    await nextTick()
    expectHead(market, initialTitle)

    await router.push('/of/market?utm_source=test#prices')
    expectHead(market, '吉他市场价格查询 · 世界服 | EVE Kit')
    settings.setLocale('en')
    await nextTick()
    expectHead(market, 'Jita Market Prices · Tranquility | EVE Kit')
    expect(document.documentElement.lang).toBe('en')

    await router.push('/gf/market/reprocess/?ref=menu')
    expectHead('/of/market/reprocess', 'Reprocessing · Serenity | EVE Kit')
    await router.push('/')
    expectHead('/', 'EVE Online Industry Tools | EVE Kit')
  } finally {
    wrapper.unmount()
    document.head.innerHTML = originalHead
    document.documentElement.lang = originalLang
  }
})
