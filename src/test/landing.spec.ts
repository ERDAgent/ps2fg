import { mount } from '@vue/test-utils'
import { createPinia } from 'pinia'
import { describe, expect, it } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'
import App from '@/App.vue'
import { sections } from '@/data/content'
import { routes } from '@/router'
import { createLanding, landingKey } from '@/utils/landing'
import { canonicalPath, canonicalUrl, pageMeta } from '@/utils/pageMeta'
import { pagePaths, sitemapPaths } from '@/utils/pages'

async function landOn(path: string) {
  const router = createRouter({ history: createMemoryHistory(), routes })
  await router.push(path)
  const landing = createLanding(router.currentRoute.value)
  const wrapper = mount(App, { global: { plugins: [createPinia(), router], provide: { [landingKey as symbol]: landing } }, attachTo: document.body })
  return { wrapper, landing }
}

describe('landing pages', () => {
  it.each([
    ['/characters/falcon', 'characters', 'Falcon'],
    ['/levels/dark-castle-area', 'levels', 'Dark Castle Area'],
    ['/items/bazooka', 'items', 'Bazooka'],
    ['/enemies/dr-erode', 'enemies', 'Dr. Erode'],
    ['/enemies/pharaoh-rider', 'enemies', 'Pharaoh Rider'],
    ['/how-to-play/system/psp', 'how-to-play', 'How to Play on PSP'],
    ['/how-to-play/mode/original', 'how-to-play', 'Original Mode on Dreamcast'],
    ['/how-to-play/venue/cfc2', 'how-to-play', 'How to Play Online with Capcom Fighting Collection 2'],
    ['/unlocks/dreamcast/stages', 'unlocks', 'Dreamcast Unlocks: Stages'],
    ['/recipes', 'recipes', 'Items Cookbook'],
  ] as const)('%s starts with only its own content, then adds the rest', async (path, section, heading) => {
    const { wrapper, landing } = await landOn(path)
    expect(wrapper.findAll('.routed-section').map(node => node.attributes('id'))).toEqual([section])
    expect(wrapper.findAll('h1').map(node => node.text())).toEqual([heading])
    landing.focused.value = false
    await wrapper.vm.$nextTick()
    expect(wrapper.findAll('.routed-section')).toHaveLength(sections.length)
    expect(wrapper.findAll('h1').map(node => node.text())).toEqual([heading])
    wrapper.unmount()
  })

  it('has one page per address, each with its own title and description', () => {
    const router = createRouter({ history: createMemoryHistory(), routes })
    expect(new Set(pagePaths).size).toBe(pagePaths.length)
    for (const path of pagePaths) expect(router.resolve(path).matched[0]?.redirect, path).toBeUndefined()
    const metas = sitemapPaths.map(path => pageMeta(router.resolve(path === '/' ? '/home' : path)))
    expect(new Set(metas.map(({ title }) => title)).size).toBe(sitemapPaths.length)
    expect(new Set(metas.map(({ description }) => description)).size).toBe(sitemapPaths.length)
  })

  it('links to every page from another page', async () => {
    const linked = new Set<string>()
    for (const path of ['/home', '/items', '/items/bazooka', '/characters', '/levels', '/enemies', '/how-to-play', '/unlocks']) {
      const { wrapper } = await landOn(path)
      for (const link of wrapper.findAll('a')) linked.add(canonicalPath(link.attributes('href') ?? ''))
      wrapper.unmount()
    }
    expect(sitemapPaths.filter(path => !linked.has(path))).toEqual([])
  })

  it('lists an item’s recipes with links to the ingredients', async () => {
    const { wrapper } = await landOn('/items/bazooka')
    expect(wrapper.findAll('.item-recipes__list li')).toHaveLength(15)
    expect(wrapper.findAll('.item-recipes__formula a').every(link => link.attributes('href')?.startsWith('/items/'))).toBe(true)
    wrapper.unmount()
  })

  it('gives each page one official address', () => {
    expect(canonicalUrl({ path: '/items/bazooka' })).toBe('https://ps2fg.com/items/bazooka')
    expect(canonicalUrl({ path: '/home' })).toBe('https://ps2fg.com/')
    expect(canonicalUrl({ path: '/unlocks/dreamcast' })).toBe('https://ps2fg.com/unlocks')
  })
})
