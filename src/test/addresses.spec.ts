import { flushPromises, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { afterEach, describe, expect, it } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'
import { modeGuides, platformGuides, playGuides } from '@/data/gettingStarted'
import { unlockGuides } from '@/data/unlocks'
import { bosses, enemies } from '@/data/world'
import { pageMeta, routes, scrollBehavior } from '@/router'
import { foePath } from '@/utils/foes'
import { modePath, systemPath, unlockPath, venuePath } from '@/utils/guides'
import GuideView from '@/views/GuideView.vue'

async function openAt(path: string) {
  const router = createRouter({ history: createMemoryHistory(), routes })
  await router.push(path)
  const pinia = createPinia()
  setActivePinia(pinia)
  const wrapper = mount(GuideView, { global: { plugins: [pinia, router] }, attachTo: document.body })
  const go = async (to: string) => { await router.push(to); await flushPromises() }
  const tab = async (area: string, label: string) => {
    await wrapper.findAll(`${area} [role="tab"]`).find(button => button.text() === label)!.trigger('click')
    await flushPromises()
  }
  return { wrapper, router, go, tab, here: () => router.currentRoute.value.fullPath, title: (area: string) => wrapper.find(`${area} .guide-panel h3`).text() }
}

describe('page addresses', () => {
  afterEach(() => window.history.replaceState(null, ''))

  it.each([
    '/about-the-game',
    '/how-to-play/system', '/how-to-play/system/dreamcast', '/how-to-play/system/arcade', '/how-to-play/system/psp', '/how-to-play/system/pc',
    '/how-to-play/mode', '/how-to-play/mode/original', '/how-to-play/mode/1-on-1', '/how-to-play/mode/arcade', '/how-to-play/mode/adventure',
    '/how-to-play/venue', '/how-to-play/venue/local', '/how-to-play/venue/cfc2', '/how-to-play/venue/emulation',
    '/unlocks', '/unlocks/dreamcast', '/unlocks/psp/stages', '/enemies/pharaoh-walker', '/enemies/pharaoh-rider',
  ])('has a page at %s', async path => {
    const router = createRouter({ history: createMemoryHistory(), routes })
    await router.push(path)
    expect(router.currentRoute.value.fullPath).toBe(path)
  })

  it.each([
    ['/game-overview', '/about-the-game'], ['/how-to-play/nope', '/how-to-play'], ['/how-to-play/system/nope', '/how-to-play/system'],
    ['/how-to-play/mode/nope', '/how-to-play/mode'], ['/how-to-play/venue/nope', '/how-to-play/venue'],
    ['/enemies/nope', '/enemies'], ['/unlocks/nope', '/unlocks'], ['/unlocks/psp/nope', '/unlocks'],
  ])('sends %s to %s', async (from, to) => {
    const router = createRouter({ history: createMemoryHistory(), routes })
    await router.push(from)
    expect(router.currentRoute.value.path).toBe(to)
  })

  it('opens every system, mode and venue from its own address', async () => {
    const { wrapper, router, go, title } = await openAt('/how-to-play/mode/adventure')
    expect(title('#select-system')).toBe('Dreamcast')
    expect(title('#select-mode')).toBe('Adventure')
    for (const mode of [...modeGuides, ...[...modeGuides].reverse()]) {
      await go(modePath(mode))
      expect(title('#select-mode'), mode.id).toBe(mode.title)
      expect(title('#select-system'), mode.id).toBe(platformGuides.find(system => system.id === mode.platform)!.title)
      expect(pageMeta(router.currentRoute.value).title, mode.id).toContain(mode.title)
    }
    expect(new Set(modeGuides.map(modePath)).size).toBe(modeGuides.length)
    for (const system of platformGuides) { await go(systemPath(system.id)); expect(title('#select-system')).toBe(system.title) }
    for (const venue of playGuides) { await go(venuePath(venue.id)); expect(title('#select-venue')).toBe(venue.title) }
    wrapper.unmount()
  })

  it('keeps the address in step with the How to Play tabs', async () => {
    const { wrapper, router, tab, here, title } = await openAt('/how-to-play')
    await tab('#select-mode', '1-on-1')
    expect(here()).toBe('/how-to-play/mode/1-on-1')
    await tab('#select-system', 'PSP')
    expect(here()).toBe('/how-to-play/system/psp')
    expect(title('#select-mode')).toBe('1 vs. 3')
    await tab('#select-mode', 'Original')
    expect(here()).toBe('/how-to-play/mode/original?system=psp')
    await tab('#select-venue', 'Emulation')
    expect(here()).toBe('/how-to-play/venue/emulation')
    expect(title('#select-mode')).toBe('Original')
    router.go(-3)
    await flushPromises()
    expect(here()).toBe('/how-to-play/mode/1-on-1')
    expect(title('#select-system')).toBe('Dreamcast')
    expect(title('#select-mode')).toBe('1-on-1')
    wrapper.unmount()
  })

  it('opens every enemy and boss, and keeps the address in step', async () => {
    const { wrapper, router, go, here } = await openAt('/enemies/dr-erode')
    const name = (file: string) => wrapper.find(`${file} h3`).text()
    expect(name('#boss-file')).toBe('Dr. Erode')
    for (const enemy of enemies) { await go(foePath(enemy.id)); expect(name('#enemy-file')).toBe(enemy.name); expect(pageMeta(router.currentRoute.value).title).toContain(enemy.name) }
    for (const boss of bosses) { await go(foePath(boss.id)); expect(name('#boss-file')).toBe(boss.name); expect(pageMeta(router.currentRoute.value).title).toContain(boss.name) }
    await wrapper.findAll('#enemies .entity-chip')[1].trigger('click')
    await flushPromises()
    expect(here()).toBe(foePath(enemies[1].id))
    await wrapper.find('[aria-label="Next boss"]').trigger('click')
    await flushPromises()
    expect(here()).toBe(foePath(bosses[0].id))
    wrapper.unmount()
  })

  it('opens every unlock guide and section, and keeps the section between systems', async () => {
    const { wrapper, router, go, tab, here, title } = await openAt('/unlocks')
    const section = () => wrapper.find('#unlocks .section-bar [aria-selected="true"]').text()
    for (const guide of unlockGuides) {
      for (const category of guide.categories) {
        await go(unlockPath(guide.platform, category.id))
        expect(title('#unlocks')).toBe(guide.title)
        expect(section()).toBe(category.label)
        expect(pageMeta(router.currentRoute.value).title).toContain(`${guide.title} Unlocks`)
      }
    }
    await go('/unlocks/dreamcast')
    expect(section()).toBe('Characters')
    await tab('#unlocks', 'Stages')
    expect(here()).toBe('/unlocks/dreamcast/stages')
    await tab('#unlocks', 'PSP')
    expect(here()).toBe('/unlocks/psp/stages')
    expect(section()).toBe('Stages')
    wrapper.unmount()
  })

  it('scrolls to what a link opens, but not for a choice made in place', async () => {
    const router = createRouter({ history: createMemoryHistory(), routes })
    const at = (path: string) => router.resolve(path) as unknown as Parameters<typeof scrollBehavior>[1]
    const scroll = (to: string, from: string) => scrollBehavior(at(to) as Parameters<typeof scrollBehavior>[0], at(from), null)
    for (const [path, el] of [['/how-to-play/mode/arcade', '#select-mode'], ['/enemies/dr-erode', '#boss-file'], ['/enemies/pharaoh-rider', '#enemy-file'], ['/unlocks/psp', '#unlocks']])
      await expect(scroll(path, '/home')).resolves.toMatchObject({ el })
    window.history.replaceState({ stay: true }, '')
    expect(scroll('/unlocks/psp', '/unlocks')).toBe(false)
    await expect(scroll('/unlocks/psp', '/levels')).resolves.toMatchObject({ el: '#unlocks' })
  })
})
