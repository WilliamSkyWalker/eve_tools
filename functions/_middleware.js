import { pageMeta } from '../src/pageMeta.js'

export async function onRequest({ request, next }) {
  const response = await next()
  if (response.status !== 200 || !response.headers.get('content-type')?.includes('text/html')) {
    return response
  }
  const meta = pageMeta(new URL(request.url).pathname)
  if (!meta) return response

  const socialTitle = {
    element(el) {
      el.setAttribute('content', meta.title)
    },
  }
  return new HTMLRewriter()
    .on('title', {
      element(el) {
        el.setInnerContent(meta.title)
      },
    })
    .on('[data-page-canonical]', {
      element(el) {
        el.setAttribute('rel', 'canonical')
        el.setAttribute('href', meta.url)
      },
    })
    .on('[data-page-url]', {
      element(el) {
        el.setAttribute('property', 'og:url')
        el.setAttribute('content', meta.url)
      },
    })
    .on('meta[property="og:title"]', socialTitle)
    .on('meta[name="twitter:title"]', socialTitle)
    .transform(response)
}
