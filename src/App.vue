<template>
  <div id="app">
    <AppHeader />
    <main class="main-content">
      <!-- Force remount on URL change so per-server data (industry.json) reloads
           when toggling between /gf/* and /of/*. -->
      <router-view :key="$route.fullPath" />
    </main>
  </div>
</template>

<script setup>
import { watch } from 'vue'
import { START_LOCATION, useRouter } from 'vue-router'
import AppHeader from './components/layout/AppHeader.vue'
import { useI18n } from './i18n'
import { pageMeta } from './pageMeta'

const { locale } = useI18n()
const router = useRouter()

watch([router.currentRoute, locale], ([route, lang]) => {
  // A lazy deep link still has START_LOCATION while its component is loading.
  if (route === START_LOCATION) return
  const meta = pageMeta(route.path, lang, route.name === 'contracts')
  document.title = meta?.title ?? 'EVE Kit'
  document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en'
  const canonical = document.querySelector('[data-page-canonical]')
  const ogUrl = document.querySelector('[data-page-url]')
  if (meta) {
    canonical.setAttribute('rel', 'canonical')
    canonical.setAttribute('href', meta.url)
    ogUrl.setAttribute('property', 'og:url')
    ogUrl.setAttribute('content', meta.url)
  } else {
    canonical.removeAttribute('rel')
    canonical.removeAttribute('href')
    ogUrl.removeAttribute('property')
    ogUrl.removeAttribute('content')
  }
  for (const tag of document.querySelectorAll('meta[property="og:title"], meta[name="twitter:title"]')) {
    tag.setAttribute('content', document.title)
  }
}, { immediate: true })
</script>
