import { createSSRApp } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { createPinia } from 'pinia'
import { createMemoryHistory, createRouter } from 'vue-router'
import App from './App.vue'
import { routes } from './router'
import { createLanding, landingKey } from './utils/landing'
import { SITE_URL, breadcrumbs, canonicalUrl, pageMeta } from './utils/pageMeta'

export { SITE_URL }
export { pagePaths, sitemapPaths } from './utils/pages'

/** Link preview for pages without a picture of their own. */
const DEFAULT_IMAGE = '/media/videos/home-reel-poster.webp'

/** Renders one address for tools/prerender.mjs. */
export async function render(path: string) {
  const router = createRouter({ history: createMemoryHistory(), routes })
  await router.push(path)
  const route = router.currentRoute.value
  if (route.path !== path) throw new Error(`${path} redirects to ${route.path}`)
  const landing = createLanding(route)
  const app = createSSRApp(App).use(createPinia()).use(router).provide(landingKey, landing)
  const { name, title, description, image } = pageMeta(route)
  return {
    html: await renderToString(app),
    name, title, description,
    url: canonicalUrl(route),
    image: SITE_URL + (image ?? DEFAULT_IMAGE),
    wide: !image || landing.view === 'level',
    breadcrumbs: name ? breadcrumbs(landing.section, name, path).map(crumb => ({ name: crumb.name, url: canonicalUrl(crumb) })) : [],
  }
}
