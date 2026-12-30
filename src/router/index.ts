import { createMemoryHistory, createRouter, createWebHistory } from 'vue-router'
import type { RouteLocationNormalized, RouterScrollBehavior } from 'vue-router'
import GuideView from '@/views/GuideView.vue'
import { sections } from '@/data/content'
import { modeGuides, platformGuides, playGuides } from '@/data/gettingStarted'
import { unlockGuides } from '@/data/unlocks'
import { bosses, characters, enemies, levels } from '@/data/world'
import { entitySlugs } from '@/utils/entities'
import { bossFromSlug, foeSlug } from '@/utils/foes'
import { fighterSlug } from '@/utils/fighters'
import { levelSlug } from '@/utils/levels'
import { canonicalUrl, pageMeta } from '@/utils/pageMeta'

/** A route pattern that only matches the given names. */
const oneOf = (names: readonly string[]) => `(${[...new Set(names)].join('|')})`
const howToPlay = { component: GuideView, meta: { section: 'how-to-play' } }
const unlockSections = unlockGuides.flatMap(guide => guide.categories.map(category => category.id))

export const routes = [
  ...sections.map(section => ({ path: `/${section.id}`, name: section.id, component: GuideView, meta: { section: section.id } })),
  { path: `/characters/:fighter(${characters.map(character => fighterSlug(character.id)).join('|')})`, name: 'fighter', component: GuideView, meta: { section: 'characters' } },
  { path: '/characters/:unknown(.*)*', redirect: '/characters' },
  { path: `/levels/:level(${levels.map(level => levelSlug(level.id)).join('|')})`, name: 'level', component: GuideView, meta: { section: 'levels' } },
  { path: '/levels/:unknown(.*)*', redirect: '/levels' },
  { path: `/items/:item(${entitySlugs.join('|')})`, name: 'item', component: GuideView, meta: { section: 'items' } },
  { path: '/items/:unknown(.*)*', redirect: '/items' },
  { path: `/how-to-play/system/:system${oneOf(platformGuides.map(guide => guide.id))}?`, name: 'play-system', ...howToPlay },
  { path: '/how-to-play/system/:unknown(.*)*', redirect: '/how-to-play/system' },
  { path: `/how-to-play/mode/:mode${oneOf(modeGuides.map(guide => guide.slug))}?`, name: 'play-mode', ...howToPlay },
  { path: '/how-to-play/mode/:unknown(.*)*', redirect: '/how-to-play/mode' },
  { path: `/how-to-play/venue/:venue${oneOf(playGuides.map(guide => guide.slug))}?`, name: 'play-venue', ...howToPlay },
  { path: '/how-to-play/venue/:unknown(.*)*', redirect: '/how-to-play/venue' },
  { path: '/how-to-play/:unknown(.*)*', redirect: '/how-to-play' },
  { path: `/enemies/:foe${oneOf([...enemies, ...bosses].map(foe => foeSlug(foe.id)))}`, name: 'foe', component: GuideView, meta: { section: 'enemies' } },
  { path: '/enemies/:unknown(.*)*', redirect: '/enemies' },
  { path: `/unlocks/:unlockSystem${oneOf(unlockGuides.map(guide => guide.platform))}/:unlockSection${oneOf(unlockSections)}?`, name: 'unlock', component: GuideView, meta: { section: 'unlocks' } },
  { path: '/unlocks/:unknown(.*)*', redirect: '/unlocks' },
  { path: '/game-overview', redirect: '/about-the-game' },
  { path: '/', redirect: '/home' },
  { path: '/:pathMatch(.*)*', redirect: '/home' },
]

export { pageMeta }

const SITE_HEADER_HEIGHT = 68

const scrollTargets: Record<string, string> = {
  fighter: '#fighter-file', level: '#level-file', item: '#item-detail',
  'play-system': '#select-system', 'play-mode': '#select-mode', 'play-venue': '#select-venue',
}
function scrollTarget(to: RouteLocationNormalized) {
  if (to.name === 'foe') return bossFromSlug(to.params.foe) ? '#boss-file' : '#enemy-file'
  return scrollTargets[to.name as string]
}

export const scrollBehavior: RouterScrollBehavior = (to, from) => {
  // A saved page opens with its content at the top already.
  if (!from.matched?.length && !to.hash && document.querySelector('#app[data-landing]')) return false
  if (to.hash) return new Promise(resolve => requestAnimationFrame(() => resolve({ el: to.hash, top: SITE_HEADER_HEIGHT, behavior: 'smooth' as const })))
  // Picking something inside a section leaves the page where it is. Arriving from elsewhere has to scroll.
  if (window.history.state?.stay && from.meta?.section === to.meta.section) return false
  const target = scrollTarget(to)
  if (target) return new Promise(resolve => requestAnimationFrame(() => resolve({ el: target, top: SITE_HEADER_HEIGHT, behavior: 'smooth' as const })))
  const section = to.meta.section as string | undefined
  if (!section) return { top: 0 }
  return new Promise(resolve => requestAnimationFrame(() => resolve({ el: `#${section}`, behavior: 'smooth' as const })))
}

const router = createRouter({
  history: import.meta.env.SSR ? createMemoryHistory() : createWebHistory(), routes,
  scrollBehavior,
})

if (!import.meta.env.SSR) router.afterEach(to => {
  const { title, description } = pageMeta(to)
  document.title = title
  document.querySelector('meta[name="description"]')?.setAttribute('content', description)
  document.querySelector('link[rel="canonical"]')?.setAttribute('href', canonicalUrl(to))
})

export default router
