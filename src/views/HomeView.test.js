import { describe, expect, it } from 'vitest'
import { createSSRApp } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { createPinia } from 'pinia'
import router from '../router'
import { useSettingsStore } from '../stores/settings'
import HomeView from './HomeView.vue'

describe('homepage market links', () => {
  it.each(['gf', 'of'])('links to both markets with %s selected', async server => {
    const pinia = createPinia()
    useSettingsStore(pinia).setServer(server)
    const app = createSSRApp(HomeView).use(pinia).use(router)
    const doc = new DOMParser().parseFromString(await renderToString(app), 'text/html')
    for (const href of ['/gf/market', '/of/market']) {
      const link = doc.querySelector(`a[href="${href}"]`)
      expect(link?.textContent.trim()).toBeTruthy()
    }
  })
})
