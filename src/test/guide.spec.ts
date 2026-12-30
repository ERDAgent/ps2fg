import { existsSync } from 'node:fs'
import { describe, expect, it, vi } from 'vitest'
import { readFileSync } from 'node:fs'
import { flushPromises, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { createMemoryHistory, createRouter } from 'vue-router'
import App from '@/App.vue'
import GuideView from '@/views/GuideView.vue'
import { useGuideStore } from '@/stores/guide'
import { fighterUnlocks } from '@/data/unlocks'
import { fighterPath } from '@/utils/fighters'
import { levelPath } from '@/utils/levels'
import { pageMeta, routes, scrollBehavior } from '@/router'
import { sections } from '@/data/content'
import { bosses, enemies, characters, levels } from '@/data/world'
import { essences, goods, items, materials } from '@/data'
import { entityFromSlug, entityPath, entitySlugs } from '@/utils/entities'

const expectedSections = [
  ['home', 'Home'],
  ['about-the-game', 'About the Game'],
  ['how-to-play', 'How to Play'],
  ['items', 'Items'],
  ['recipes', 'Recipes'],
  ['characters', 'Characters'],
  ['levels', 'Levels'],
  ['enemies', 'Enemies'],
  ['unlocks', 'Unlocks'],
  ['history', 'History'],
  ['about', 'About Us'],
] as const

function testRouter() {
  return createRouter({ history: createMemoryHistory(), routes })
}

async function mountAppAt(path: string) {
  const router = testRouter()
  await router.push(path)
  await router.isReady()
  const pinia = createPinia()
  setActivePinia(pinia)
  const wrapper = mount(App, { global: { plugins: [pinia, router] }, attachTo: document.body })
  await wrapper.vm.$nextTick()
  return { wrapper, router }
}

async function mountGuide() {
  const router = testRouter()
  await router.push('/home')
  await router.isReady()
  const pinia = createPinia()
  setActivePinia(pinia)
  const wrapper = mount(GuideView, { global: { plugins: [pinia, router] }, attachTo: document.body })
  return { wrapper, router }
}

function setSectionPositions(activeIndex: number) {
  document.querySelector<HTMLElement>('.site-header')!.getBoundingClientRect = () => ({ top: 0, bottom: 64 } as DOMRect)
  document.querySelectorAll<HTMLElement>('.routed-section').forEach((section, index) => {
    const top = (index - activeIndex) * 500 + 64
    section.getBoundingClientRect = () => ({ top, bottom: top + 400 } as DOMRect)
  })
}

function currentLinks(wrapper: Awaited<ReturnType<typeof mountAppAt>>['wrapper']) {
  return wrapper.findAll('#primary-navigation a[aria-current="page"]')
}

describe('section routing', () => {
  it('keeps navigation, generated routes, and rendered sections in the requested order', async () => {
    expect(sections.map(section => [section.id, section.label])).toEqual(expectedSections)
    expect(routes.slice(0, expectedSections.length).map(route => route.path)).toEqual(expectedSections.map(([id]) => `/${id}`))

    const { wrapper } = await mountAppAt('/home')
    expect(wrapper.findAll('#primary-navigation a:not(.site-header__link--sister)').map(link => link.text())).toEqual(expectedSections.map(([, label]) => label))
    expect(wrapper.findAll('.site-header__link--sister').map(link => link.attributes('href'))).toEqual(['https://erle.ps2fg.com', 'https://arcstone.online'])
    expect(wrapper.findAll('.site-footer__nav a:not(.site-footer__sister)').map(link => link.text())).toEqual(expectedSections.map(([, label]) => label))
    expect(wrapper.findAll('.site-footer__sister').map(link => link.attributes('href'))).toEqual(['https://erle.ps2fg.com', 'https://arcstone.online'])
    expect(wrapper.findAll('.routed-section').map(section => section.attributes('id'))).toEqual(expectedSections.map(([id]) => id))
    wrapper.unmount()
  })

  it('routes How to Play by its accessible section id and keeps About Us at /about', async () => {
    const { wrapper, router } = await mountAppAt('/how-to-play')
    expect(router.currentRoute.value.meta.section).toBe('how-to-play')
    expect(wrapper.find('#how-to-play').attributes('aria-labelledby')).toBe('how-to-play-title')
    expect(wrapper.find('#how-to-play-title').text()).toBe('Getting Started')
    expect(wrapper.find('#primary-navigation a[aria-current="page"]').text()).toBe('How to Play')
    const aboutLink = wrapper.findAll('#primary-navigation a').find(link => link.text() === 'About Us')
    expect(aboutLink?.attributes('href')).toBe('/about')
    wrapper.unmount()
  })

  it('targets the initial section and updates active feedback after a route change', async () => {
    const { wrapper, router } = await mountAppAt('/levels')
    expect(wrapper.find('a[aria-current="page"]').text()).toBe('Levels')
    expect(router.currentRoute.value.meta.section).toBe('levels')
    await router.push('/items')
    await wrapper.vm.$nextTick()
    expect(wrapper.find('a[aria-current="page"]').text()).toBe('Items')
    expect(router.currentRoute.value.meta.section).toBe('items')
    wrapper.unmount()
  })

  it('holds route feedback at the old viewport until the target reaches the header anchor', async () => {
    const { wrapper, router } = await mountAppAt('/home')
    setSectionPositions(0)
    window.dispatchEvent(new Event('scroll'))
    await wrapper.vm.$nextTick()

    await router.push('/levels')
    await wrapper.vm.$nextTick()
    window.dispatchEvent(new Event('scroll'))
    await wrapper.vm.$nextTick()
    expect(currentLinks(wrapper)).toHaveLength(1)
    expect(currentLinks(wrapper)[0].text()).toBe('Levels')

    setSectionPositions(6)
    window.dispatchEvent(new Event('scroll'))
    await wrapper.vm.$nextTick()
    expect(currentLinks(wrapper)[0].text()).toBe('Levels')

    setSectionPositions(3)
    window.dispatchEvent(new Event('scroll'))
    await wrapper.vm.$nextTick()
    expect(currentLinks(wrapper)[0].text()).toBe('Items')
    wrapper.unmount()
  })

  it('tracks manual scrolling across section boundaries without routing or history writes', async () => {
    const { wrapper, router } = await mountAppAt('/home')
    const push = vi.spyOn(router, 'push')
    const replace = vi.spyOn(router, 'replace')
    const historyPush = vi.spyOn(window.history, 'pushState')
    const historyReplace = vi.spyOn(window.history, 'replaceState')

    for (const index of [0, 3, 6]) {
      setSectionPositions(index)
      window.dispatchEvent(new Event('scroll'))
      await wrapper.vm.$nextTick()
      expect(currentLinks(wrapper)).toHaveLength(1)
      expect(currentLinks(wrapper)[0].text()).toBe(expectedSections[index][1])
    }
    expect(push).not.toHaveBeenCalled()
    expect(replace).not.toHaveBeenCalled()
    expect(historyPush).not.toHaveBeenCalled()
    expect(historyReplace).not.toHaveBeenCalled()
    wrapper.unmount()
  })

  it('activates the first and final sections at page boundaries and cleans up listeners', async () => {
    const add = vi.spyOn(window, 'addEventListener')
    const remove = vi.spyOn(window, 'removeEventListener')
    const { wrapper } = await mountAppAt('/home')
    setSectionPositions(0)
    window.dispatchEvent(new Event('scroll'))
    await wrapper.vm.$nextTick()
    expect(currentLinks(wrapper)[0].text()).toBe('Home')

    Object.defineProperty(document.documentElement, 'scrollHeight', { value: 4000, configurable: true })
    Object.defineProperty(window, 'innerHeight', { value: 800, configurable: true })
    Object.defineProperty(window, 'scrollY', { value: 3200, configurable: true })
    window.dispatchEvent(new Event('scroll'))
    await wrapper.vm.$nextTick()
    expect(currentLinks(wrapper)[0].text()).toBe('About Us')
    wrapper.unmount()
    expect(add).toHaveBeenCalledWith('scroll', expect.any(Function), { passive: true })
    expect(remove).toHaveBeenCalledWith('scroll', expect.any(Function))
    expect(remove).toHaveBeenCalledWith('resize', expect.any(Function))
  })

  it('recovers an unknown path to the home route', async () => {
    const { wrapper, router } = await mountAppAt('/not-a-real-section')
    expect(router.currentRoute.value.path).toBe('/home')
    expect(wrapper.find('#primary-navigation a[aria-current="page"]').text()).toBe('Home')
    wrapper.unmount()
  })

  it('prefers a target hash over the section id, offset for the fixed header, so links can point past a section to a specific element', async () => {
    const target = { meta: { section: 'recipes' }, hash: '#recipe-lookup' } as Parameters<typeof scrollBehavior>[0]
    await expect(scrollBehavior(target, target, null)).resolves.toEqual({ el: '#recipe-lookup', top: 68, behavior: 'smooth' })

    const sectionOnly = { meta: { section: 'recipes' }, hash: '' } as Parameters<typeof scrollBehavior>[0]
    await expect(scrollBehavior(sectionOnly, sectionOnly, null)).resolves.toEqual({ el: '#recipes', behavior: 'smooth' })
  })
})

describe('guide interactions', () => {
  it('starts on Falcon and selecting Wang-Tang updates the details', async () => {
    const { wrapper } = await mountGuide()
    expect(wrapper.find('.fighter-file h3').text()).toBe('Falcon')
    const wangTang = wrapper.findAll('.portrait').find(button => button.text().includes('Wang-Tang'))
    expect(wangTang).toBeTruthy()
    await wangTang!.trigger('click')
    expect(wrapper.find('.fighter-file h3').text()).toBe('Wang-Tang')
    expect(wrapper.find('.fighter-file__tagline').text()).toContain('martial artist')
    wrapper.unmount()
  })

  it('steps back and forth through characters with the big corner arrows on the fighter file, wrapping at the ends', async () => {
    const { wrapper } = await mountGuide()
    expect(wrapper.find('.fighter-file h3').text()).toBe(characters[0].name)

    await wrapper.find('[aria-label="Previous character"]').trigger('click')
    expect(wrapper.find('.fighter-file h3').text()).toBe(characters[characters.length - 1].name)

    await wrapper.find('[aria-label="Next character"]').trigger('click')
    expect(wrapper.find('.fighter-file h3').text()).toBe(characters[0].name)

    await wrapper.find('[aria-label="Next character"]').trigger('click')
    expect(wrapper.find('.fighter-file h3').text()).toBe(characters[1].name)
    wrapper.unmount()
  })

  it('scrolls back to the character select grid from the fighter-file\'s middle arrow', async () => {
    const scrollIntoView = vi.spyOn(Element.prototype, 'scrollIntoView')
    const { wrapper } = await mountGuide()
    const characterSelect = wrapper.find('.character-select')
    await wrapper.find('[aria-label="Back to character select"]').trigger('click')
    expect(scrollIntoView.mock.instances).toContain(characterSelect.element)
    wrapper.unmount()
  })

  it('renders and synchronously filters the full canonical item catalog', async () => {
    const { wrapper } = await mountGuide()
    await wrapper.findAll('.catalog-tabs [role="tab"]')[1].trigger('click')
    expect(wrapper.find('.item-detail h3').text()).toBe('Gun')
    expect(wrapper.findAll('.item-tile')).toHaveLength(items.length)
    await wrapper.find('#item-search').setValue('mAcHiNe GuN')
    expect(wrapper.findAll('.item-tile')).toHaveLength(1)
    const machineGun = wrapper.findAll('.item-tile').find(button => button.text().includes('Machine Gun'))
    await machineGun!.find('.item-tile__select').trigger('click')
    expect(wrapper.find('.item-detail h3').text()).toBe('Machine Gun')
    expect(wrapper.find('.item-detail').text()).toContain('Item 2')
    wrapper.unmount()
  })

  it('jumps from the item detail panel to its recipe entry without writing to the recipe search input', async () => {
    const { wrapper, router } = await mountGuide()
    await wrapper.findAll('.catalog-tabs [role="tab"]')[1].trigger('click')
    await wrapper.find('#item-search').setValue('mAcHiNe GuN')
    await wrapper.find('.item-detail__recipe-link').trigger('click')
    await flushPromises()
    expect(router.currentRoute.value.path).toBe('/recipes')
    expect(router.currentRoute.value.hash).toBe('#recipe-lookup')
    expect((wrapper.find('#recipe-search').element as HTMLInputElement).value).toBe('')
    expect(wrapper.find('.recipe-result-heading h3').text()).toBe('Machine Gun')
    wrapper.unmount()
  })

  it('jumps from a recipe-entity back to the items catalog under the All filter, regardless of kind', async () => {
    const { wrapper, router } = await mountGuide()
    await wrapper.find('#recipe-search').setValue('mAcHiNe GuN')
    await wrapper.find('#recipe-search').trigger('keydown', { key: 'Enter' })
    const ingredients = wrapper.findAll('.recipe-entity')
    const gunpowder = ingredients.find(entity => entity.text().includes('Gunpowder'))
    await gunpowder!.find('.recipe-entity__link--catalog').trigger('click')
    await flushPromises()
    expect(router.currentRoute.value.path).toBe('/items/gunpowder')
    const tabs = wrapper.findAll('.catalog-tabs [role="tab"]')
    expect(tabs[0].attributes('aria-selected')).toBe('true')
    expect(wrapper.find('.item-detail h3').text().replace(/\u00AD/g, '')).toBe('Gunpowder')
    expect(document.getElementById('item-tile-material-gunpowder')!.classList).toContain('item-tile--active')
    wrapper.unmount()
  })

  it('jumps from the recipe-result-heading info button to the items catalog for the currently selected item', async () => {
    const { wrapper, router } = await mountGuide()
    await wrapper.find('#recipe-search').setValue('mAcHiNe GuN')
    await wrapper.find('#recipe-search').trigger('keydown', { key: 'Enter' })
    await wrapper.find('.recipe-result-heading__link').trigger('click')
    await flushPromises()
    expect(router.currentRoute.value.path).toBe('/items/machine-gun')
    expect(wrapper.find('.item-detail h3').text()).toBe('Machine Gun')
    wrapper.unmount()
  })

  it('gives every catalog entry its own address and title', () => {
    const all = [...items, ...materials, ...essences, ...goods]
    expect(entitySlugs).toHaveLength(all.length)
    const router = testRouter()
    for (const record of all) {
      const target = router.resolve(entityPath(record.id))
      expect(target.name, record.name).toBe('item')
      expect(entityFromSlug(target.params.item)?.id).toBe(record.id)
      expect(pageMeta(target).title).toContain(record.name)
    }
    expect(entityFromSlug('brave-mans-axe')?.name).toBe("Brave Man's Axe")
  })

  it('opens an item from its address and keeps the address in step', async () => {
    const { wrapper, router } = await mountAppAt('/items/gunpowder')
    const shown = () => [wrapper.find('.item-detail h3').text().replace(/\u00AD/g, ''), router.currentRoute.value.path]
    expect(shown()).toEqual(['Gunpowder', '/items/gunpowder'])

    // Picking a tab, an item, an arrow or a search result all move the address along.
    await wrapper.findAll('.catalog-tabs [role="tab"]')[1].trigger('click')
    await flushPromises()
    expect(shown()).toEqual(['Gun', '/items/gun'])
    await wrapper.findAll('.item-tile a')[1].trigger('click')
    await flushPromises()
    expect(shown()).toEqual(['Machine Gun', '/items/machine-gun'])
    await wrapper.find('[aria-label="Next catalog entity"]').trigger('click')
    await flushPromises()
    expect(shown()).toEqual(['Bazooka', '/items/bazooka'])
    await wrapper.find('#item-search').setValue('light stone')
    await flushPromises()
    expect(shown()).toEqual(['Light Stone', '/items/light-stone'])

    // An address whose item is filtered out clears the filters.
    await router.push('/items/trident')
    await flushPromises()
    expect(shown()).toEqual(['Trident', '/items/trident'])
    await router.push('/items/nothing')
    expect(router.currentRoute.value.path).toBe('/items')
    wrapper.unmount()
  })

  it('leaves the address alone when filtering from another page', async () => {
    const { wrapper, router } = await mountGuide()
    await wrapper.find('#item-search').setValue('light stone')
    await flushPromises()
    expect(router.currentRoute.value.path).toBe('/home')
    wrapper.unmount()
  })

  it('steps back and forth through the catalog with the big corner arrows on the item detail, wrapping at the ends', async () => {
    const { wrapper } = await mountGuide()
    const firstName = wrapper.find('.item-detail h3').text()

    await wrapper.find('[aria-label="Next catalog entity"]').trigger('click')
    const secondName = wrapper.find('.item-detail h3').text()
    expect(secondName).not.toBe(firstName)

    await wrapper.find('[aria-label="Previous catalog entity"]').trigger('click')
    expect(wrapper.find('.item-detail h3').text()).toBe(firstName)

    await wrapper.find('[aria-label="Previous catalog entity"]').trigger('click')
    expect(wrapper.find('.item-detail h3').text()).not.toBe(firstName)
    await wrapper.find('[aria-label="Next catalog entity"]').trigger('click')
    expect(wrapper.find('.item-detail h3').text()).toBe(firstName)
    wrapper.unmount()
  })

  it('provides ordered catalog tabs with Items selected by default and exact populations', async () => {
    const { wrapper } = await mountGuide()
    const tabs = wrapper.findAll('.catalog-tabs [role="tab"]')
    expect(tabs.map(tab => tab.text())).toEqual(['All', 'Items', 'Materials', 'Essences', 'Shop Goods'])
    expect(tabs.map(tab => tab.attributes('aria-selected'))).toEqual(['false', 'true', 'false', 'false', 'false'])
    expect(tabs.map(tab => tab.attributes('tabindex'))).toEqual(['-1', '0', '-1', '-1', '-1'])
    expect(wrapper.findAll('.item-tile')).toHaveLength(121)
    await tabs[0].trigger('click')
    expect(wrapper.findAll('.item-tile')).toHaveLength(175)
    await tabs[2].trigger('click')
    expect(wrapper.findAll('.item-tile')).toHaveLength(22)
    await tabs[3].trigger('click')
    expect(wrapper.findAll('.item-tile')).toHaveLength(9)
    await tabs[4].trigger('click')
    expect(wrapper.findAll('.item-tile')).toHaveLength(23)
    wrapper.unmount()
  })

  it('supports wrapped arrow and Home/End tab activation with focus', async () => {
    const { wrapper } = await mountGuide()
    let tabs = wrapper.findAll<HTMLButtonElement>('.catalog-tabs [role="tab"]')
    tabs[1].element.focus()
    await tabs[1].trigger('keydown', { key: 'ArrowLeft' })
    tabs = wrapper.findAll('.catalog-tabs [role="tab"]')
    expect(tabs[0].attributes('aria-selected')).toBe('true')
    expect(document.activeElement).toBe(tabs[0].element)
    await tabs[0].trigger('keydown', { key: 'ArrowLeft' })
    tabs = wrapper.findAll('.catalog-tabs [role="tab"]')
    expect(tabs[4].attributes('aria-selected')).toBe('true')
    await tabs[4].trigger('keydown', { key: 'Home' })
    expect(wrapper.findAll('.catalog-tabs [role="tab"]')[0].attributes('aria-selected')).toBe('true')
    await wrapper.findAll('.catalog-tabs [role="tab"]')[0].trigger('keydown', { key: 'End' })
    expect(wrapper.findAll('.catalog-tabs [role="tab"]')[4].attributes('aria-selected')).toBe('true')
    wrapper.unmount()
  })

  it('searches padded and numeric numbers within each kind and clears stale selection', async () => {
    const { wrapper } = await mountGuide()
    await wrapper.findAll('.catalog-tabs [role="tab"]')[1].trigger('click')
    await wrapper.find('#item-search').setValue('1')
    expect(wrapper.findAll('.item-tile')).toHaveLength(1)
    expect(wrapper.find('.item-tile').text()).toContain('Gun')
    await wrapper.findAll('.catalog-tabs [role="tab"]')[2].trigger('click')
    expect(wrapper.findAll('.item-tile')).toHaveLength(1)
    expect(wrapper.find('.item-detail h3').text()).toBe('Flame Element')
    expect(wrapper.find('.item-detail').text()).toContain('Material 1')
    const materialFilterBars = wrapper.findAll('.filter-bar')
    expect(materialFilterBars).toHaveLength(1)
    expect(materialFilterBars[0].attributes('aria-label')).toBe('Filter materials by rarity')
    await wrapper.find('#item-search').setValue('not present')
    expect(wrapper.findAll('.item-tile')).toHaveLength(0)
    expect(wrapper.find('.item-detail').text()).toContain('No Item Selected')
    await wrapper.findAll('.catalog-tabs [role="tab"]')[3].trigger('click')
    await wrapper.find('#item-search').setValue('01')
    expect(wrapper.find('.item-detail h3').text()).toBe('Horror Card')
    expect(wrapper.find('.item-detail img').attributes('alt')).toContain('essence artwork')
    wrapper.unmount()
  })

  it('resets category when leaving Items and renders kind-specific detail fields', async () => {
    const { wrapper } = await mountGuide()
    await wrapper.findAll('.catalog-tabs [role="tab"]')[1].trigger('click')
    const category = wrapper.find('.filter-bar').findAll('.chip').find(chip => chip.text() !== 'All Functions')!
    await category.trigger('click')
    await wrapper.findAll('.catalog-tabs [role="tab"]')[2].trigger('click')
    expect(wrapper.findAll('.item-tile')).toHaveLength(materials.length)
    expect(wrapper.find('.item-detail').text()).toContain('Material type')
    expect(wrapper.findAll('.item-detail__recipe-link')).toHaveLength(0)
    await wrapper.findAll('.catalog-tabs [role="tab"]')[3].trigger('click')
    expect(wrapper.findAll('.item-tile')).toHaveLength(essences.length)
    expect(wrapper.find('.item-detail').text()).toContain('Essence card')
    expect(wrapper.findAll('.item-detail__recipe-link')).toHaveLength(0)
    await wrapper.findAll('.catalog-tabs [role="tab"]')[1].trigger('click')
    expect(wrapper.findAll('.item-tile')).toHaveLength(items.length)
    expect(wrapper.findAll('.chip')[0].classes()).toContain('chip--active')
    wrapper.unmount()
  })

  it('keeps new controls constrained at a 360px viewport without page-level overflow', () => {
    const styles = readFileSync(`${process.cwd()}/src/assets/styles/main.scss`, 'utf8')
    const mobileStyles = styles.slice(styles.indexOf('@media (max-width: 680px)'))
    expect(mobileStyles).toContain('.catalog-tabs { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); }')
    expect(mobileStyles).toContain('.catalog-tabs [role="tab"] { min-width: 0; }')
    expect(styles).toContain('.recipe-lookup__search { min-width: 0;}')
  })

  it('renders canonical boss, character, and level records', async () => {
    const { wrapper } = await mountGuide()
    expect(wrapper.findAll('.portrait').map(node => node.findAll('span').at(-1)!.text())).toEqual(characters.map(record => record.name))
    expect(wrapper.findAll('.level-chip').map(node => node.text())).toEqual(levels.map((record, index) => `${record.stageCount} Stage${String(index + 1).padStart(2, '0')}${record.name}${record.modes.join('')}`))
    expect(wrapper.find('[aria-label="Boss encounters"]').findAll('.entity-chip').map(node => node.text())).toEqual(bosses.map(record => record.name))
    const bossDetailImage = wrapper.find('#enemies').findAll('.subsection')[1].find('.entity-file__portrait')
    expect(bossDetailImage.attributes('src')).toBe(bosses[0].media)
    wrapper.unmount()
  })

  it('renders chip art for base-roster characters and an initials fallback for PSP exclusives, badged accordingly', async () => {
    const { wrapper } = await mountGuide()
    const portraitButtons = wrapper.findAll('.portrait')
    expect(portraitButtons).toHaveLength(characters.length)
    characters.forEach((character, index) => {
      const button = portraitButtons[index]
      const img = button.find('img.portrait__avatar')
      const badge = button.find('.status-tag')
      if (character.media) {
        expect(img.exists(), character.name).toBe(true)
        expect(img.attributes('src')).toBe(character.media)
      } else {
        expect(img.exists(), character.name).toBe(false)
        expect(button.find('span.portrait__avatar').text()).toBe(character.name.slice(0, 2).toUpperCase())
      }
      expect(badge.exists(), character.name).toBe(character.availability.length === 1 && character.availability[0] === 'PSP')
    })
    wrapper.unmount()
  })

  it('renders full portrait art and a PSP-exclusive badge in the fighter file for Kraken and Valgas only', async () => {
    const { wrapper } = await mountGuide()
    const kraken = wrapper.findAll('.portrait').find(button => button.text().includes('Kraken'))!
    await kraken.trigger('click')
    expect(wrapper.find('.fighter-file__hero img.fighter-file__portrait').attributes('src')).toBe('/media/characters/full/kraken-full.png')
    expect(wrapper.find('.fighter-file__hero .status-tag').text()).toBe('PSP exclusive')

    const falcon = wrapper.findAll('.portrait').find(button => button.text().includes('Falcon'))!
    await falcon.trigger('click')
    await wrapper.findAll('.fighter-file__views button').at(-1)!.trigger('click')
    expect(wrapper.find('.fighter-file__hero img.fighter-file__portrait').attributes('src')).toBe('/media/characters/full/falcon-full.png')
    expect(wrapper.find('.fighter-file__hero .status-tag').exists()).toBe(false)
    wrapper.unmount()
  })

  it('selects the first move by default, orders standard before unique, and switches the clip on selection', async () => {
    const { wrapper } = await mountGuide()
    const falcon = characters.find(character => character.name === 'Falcon')!
    const moveButtons = wrapper.findAll('.move-nav__item--standard, .move-nav__item--unique')
    expect(moveButtons.map(button => button.find('.move-nav__name').text())).toEqual(falcon.moveList.map(move => move.name))
    expect(moveButtons.map(button => button.find('.move-nav__type').text())).toEqual(falcon.moveList.map(move => move.type))
    expect(moveButtons[0].classes()).toContain('move-nav__item--active')
    expect(wrapper.find('.detail-panel--moves .move-video__label').text()).toBe(falcon.moveList[0].name)
    expect(wrapper.find('.detail-panel--moves .move-video__player source').attributes('src')).toBe(falcon.moveList[0].video)

    const lastMove = moveButtons.at(-1)!
    await lastMove.trigger('click')
    expect(lastMove.classes()).toContain('move-nav__item--active')
    expect(wrapper.find('.detail-panel--moves .move-video__label').text()).toBe(falcon.moveList.at(-1)!.name)
    wrapper.unmount()
  })

  it('switches the portrait between the spins and the art, and starts over with each fighter', async () => {
    const { wrapper } = await mountGuide()
    const views = () => wrapper.findAll('.fighter-file__views button')
    const still = () => wrapper.find('.fighter-file__spin img')
    expect(views().map(button => button.text())).toEqual(['Normal', 'Transformed', 'Art'])
    expect(still().attributes('src')).toBe('/media/characters/spin/falcon-normal-still.webp')
    await views()[1].trigger('click')
    expect(still().attributes('src')).toBe('/media/characters/spin/falcon-power-still.webp')
    await views()[2].trigger('click')
    expect(still().exists()).toBe(false)
    expect(views()[2].attributes('aria-pressed')).toBe('true')

    const portrait = (name: string) => wrapper.findAll('.portrait').find(button => button.text().includes(name))!
    await portrait('Kraken').trigger('click')
    expect(views()).toHaveLength(0)
    expect(wrapper.find('.fighter-file__portrait').exists()).toBe(true)
    await portrait('Falcon').trigger('click')
    expect(views()[0].attributes('aria-pressed')).toBe('true')
    wrapper.unmount()
  })

  it('starts a new clip player when switching fighters, even for moves with the same name', async () => {
    const { wrapper } = await mountGuide()
    const players = () => wrapper.findAll('.move-video__player').slice(0, 2).map(player => player.element)
    const before = players()
    await wrapper.findAll('.portrait').find(button => button.text().includes('Mel'))!.trigger('click')
    const after = players()
    expect(after).toHaveLength(2)
    after.forEach((player, index) => expect(player).not.toBe(before[index]))
    wrapper.unmount()
  })

  it('resets the selected move and special to the first entry when switching characters', async () => {
    const { wrapper } = await mountGuide()
    const wangTang = characters.find(character => character.name === 'Wang-Tang')!
    await wrapper.findAll('.move-nav__item--standard, .move-nav__item--unique').at(-1)!.trigger('click')
    await wrapper.findAll('.detail-panel--specials .move-nav__item').at(-1)!.trigger('click')

    await wrapper.findAll('.portrait').find(button => button.text().includes('Wang-Tang'))!.trigger('click')
    expect(wrapper.find('.detail-panel--moves .move-video__label').text()).toBe(wangTang.moveList[0].name)
    expect(wrapper.find('.detail-panel--specials .move-video__label').text()).toBe(wangTang.specials[0].name)
    wrapper.unmount()
  })

  it('renders a special moves list styled apart from the standard moves list and switches its clip independently', async () => {
    const { wrapper } = await mountGuide()
    const falcon = characters.find(character => character.name === 'Falcon')!
    const specialButtons = wrapper.findAll('.detail-panel--specials .move-nav__item')
    expect(specialButtons).toHaveLength(falcon.specials.length)
    specialButtons.forEach(button => expect(button.classes()).toContain('move-nav__item--special'))
    expect(specialButtons[0].classes()).toContain('move-nav__item--active')
    expect(wrapper.find('.detail-panel--specials .move-video__label').text()).toBe(falcon.specials[0].name)

    await specialButtons[1].trigger('click')
    expect(specialButtons[1].classes()).toContain('move-nav__item--active')
    expect(wrapper.find('.detail-panel--specials .move-video__label').text()).toBe(falcon.specials[1].name)
    expect(wrapper.find('.detail-panel--moves .move-video__label').text()).toBe(falcon.moveList[0].name)
    wrapper.unmount()
  })

  it('lists characteristics with their values, and says so when they are not confirmed', async () => {
    const { wrapper } = await mountGuide()
    const falcon = characters.find(character => character.name === 'Falcon')!.characteristics!
    const rows = wrapper.findAll('.characteristics-list > div')
    expect(rows.map(row => row.find('dt').text())).toEqual(['Attack', 'Toughness', 'Speed', 'Jump'])
    expect(rows.map(row => row.find('.badge').text())).toEqual([falcon.attack.level, falcon.toughness.level, falcon.speed.level, falcon.jump.level])
    expect(rows[0].text()).toContain(falcon.attack.value)

    await wrapper.findAll('.portrait').find(button => button.text().includes('Kraken'))!.trigger('click')
    expect(wrapper.find('.characteristics-list').exists()).toBe(false)
    expect(wrapper.find('.fighter-file__details').exists()).toBe(false)
    expect(wrapper.find('.fighter-file__psp-note').text()).toContain('Kraken is only playable in the PSP version')
    expect(wrapper.find('.character-slideshow').exists()).toBe(false)
    wrapper.unmount()
  })

  it('shows favorite weapons, shortens long lists, and opens an item', async () => {
    const { wrapper, router } = await mountGuide()
    await wrapper.findAll('.portrait').find(button => button.find('.sr-only').text() === 'Mel')!.trigger('click')
    const mel = characters.find(character => character.name === 'Mel')!
    expect(wrapper.findAll('.favorite-weapons li')).toHaveLength(12)
    await wrapper.find('.fighter-file__favorites > .text-link').trigger('click')
    expect(wrapper.findAll('.favorite-weapons li')).toHaveLength(mel.favorites.length)
    await wrapper.find('.favorite-weapons a').trigger('click')
    await flushPromises()
    expect(router.currentRoute.value.path).toBe(entityPath(mel.favorites[0].itemId))
    wrapper.unmount()
  })

  it('gives every fighter a link that opens them, and keeps the address in step', async () => {
    const { wrapper, router } = await mountAppAt('/characters/rouge')
    const name = () => wrapper.find('.fighter-file h3').text()
    expect(name()).toBe('Rouge')
    for (const character of characters) {
      await router.push(fighterPath(character.id))
      expect(router.currentRoute.value.name, character.name).toBe('fighter')
      expect(name()).toBe(character.name)
      expect(pageMeta(router.currentRoute.value).title).toContain(character.name)
    }
    await wrapper.findAll('.portrait')[1].trigger('click')
    await flushPromises()
    expect(router.currentRoute.value.path).toBe(fighterPath(characters[1].id))
    await wrapper.find('[aria-label="Next character"]').trigger('click')
    await flushPromises()
    expect(router.currentRoute.value.path).toBe(fighterPath(characters[2].id))
    expect(name()).toBe(characters[2].name)
    await router.push('/characters/nobody')
    expect(router.currentRoute.value.path).toBe('/characters')
    wrapper.unmount()
  })

  it('sorts the comparison table best first, then the other way', async () => {
    const { wrapper } = await mountGuide()
    const names = () => wrapper.findAll('.fighter-compare tbody th').map(cell => cell.text())
    const heading = (label: string) => wrapper.findAll('.fighter-compare thead th').find(cell => cell.text().startsWith(label))!
    expect(names()).toHaveLength(characters.filter(character => character.characteristics).length)
    expect(names()[0]).toBe('Gunrock')
    expect(names().at(-1)).toBe('Mel')
    expect(heading('Attack').attributes('aria-sort')).toBe('descending')
    await heading('Toughness').find('button').trigger('click')
    expect(names()[0]).toBe('Gunrock')
    expect(heading('Toughness').attributes('aria-sort')).toBe('ascending')
    await heading('Toughness').find('button').trigger('click')
    expect(names()[0]).toBe('Mel')
    await heading('Fighter').find('button').trigger('click')
    expect(names()).toEqual([...names()].sort((a, b) => a.localeCompare(b)))
    wrapper.unmount()
  })

  it('says how to unlock each hidden fighter and opens the right guide', async () => {
    const { wrapper, router } = await mountGuide()
    expect(characters.filter(character => character.keywords.includes('unlockable')).map(character => character.id).sort()).toEqual(Object.keys(fighterUnlocks).sort())
    expect(wrapper.find('.fighter-file__unlock').exists()).toBe(false)
    await wrapper.findAll('.portrait').find(button => button.text().includes('Valgas'))!.trigger('click')
    expect(wrapper.find('.fighter-file__unlock').text()).toContain('1 vs. 3 Mode as Kraken')
    await wrapper.find('.fighter-file__unlock button').trigger('click')
    await flushPromises()
    expect(router.currentRoute.value.path).toBe('/unlocks/psp')
    expect(wrapper.find('#unlocks .guide-panel h3').text()).toBe('PSP')
    wrapper.unmount()
  })

  it('lists the fighters who favor an item and opens one of them', async () => {
    const { wrapper, router } = await mountGuide()
    const store = useGuideStore()
    store.viewEntityInCatalog('item-frozentuna')
    await flushPromises()
    const fans = characters.filter(character => character.favorites.some(favorite => favorite.itemId === 'item-frozentuna'))
    const buttons = wrapper.findAll('.item-fans a')
    expect(buttons.map(button => button.find('span').text())).toEqual(fans.map(character => character.name))
    expect(wrapper.find('.item-fans p').text()).toBe('These fighters do 40% extra damage with it.')
    await buttons[1].trigger('click')
    await flushPromises()
    expect(router.currentRoute.value.fullPath).toBe(fighterPath(fans[1].id))
    expect(wrapper.find('.fighter-file h3').text()).toBe(fans[1].name)

    const favored = new Set(characters.flatMap(character => character.favorites.map(favorite => favorite.itemId)))
    store.viewEntityInCatalog(items.find(item => !favored.has(item.id))!.id)
    await flushPromises()
    expect(wrapper.find('.item-fans').exists()).toBe(false)
    wrapper.unmount()
  })

  it('selects a level from the nav grid and updates the level file below it', async () => {
    const { wrapper } = await mountGuide()
    expect(wrapper.find('.level-file h3').text()).toBe(levels[0].name)

    const chips = wrapper.findAll('.level-chip')
    expect(chips).toHaveLength(levels.length)
    const secondLevel = levels[1]
    const chip = chips.find(button => button.text().includes(secondLevel.name))!
    await chip.trigger('click')

    expect(wrapper.find('.level-file h3').text()).toBe(secondLevel.name)
    expect(wrapper.findAll('.level-file__copy p').at(-1)!.text()).toBe(secondLevel.description)
    expect(chip.attributes('aria-current')).toBe('true')
    wrapper.unmount()
  })

  it('scrolls the level file into view when a level chip is selected', async () => {
    const scrollIntoView = vi.spyOn(Element.prototype, 'scrollIntoView')
    const { wrapper } = await mountGuide()
    const secondLevel = levels[1]
    const chip = wrapper.findAll('.level-chip').find(button => button.text().includes(secondLevel.name))!
    await chip.trigger('click')
    await wrapper.vm.$nextTick()
    expect(scrollIntoView).toHaveBeenCalledWith({ behavior: 'smooth', block: 'start' })
    wrapper.unmount()
  })

  it('steps back and forth through levels with the big corner arrows on the level file, wrapping at the ends', async () => {
    const { wrapper } = await mountGuide()
    expect(wrapper.find('.level-file h3').text()).toBe(levels[0].name)

    await wrapper.find('[aria-label="Previous arena"]').trigger('click')
    expect(wrapper.find('.level-file h3').text()).toBe(levels[levels.length - 1].name)

    await wrapper.find('[aria-label="Next arena"]').trigger('click')
    expect(wrapper.find('.level-file h3').text()).toBe(levels[0].name)

    await wrapper.find('[aria-label="Next arena"]').trigger('click')
    expect(wrapper.find('.level-file h3').text()).toBe(levels[1].name)
    wrapper.unmount()
  })

  it('gives every level a link that opens it, and keeps the address in step', async () => {
    const { wrapper, router } = await mountAppAt('/levels/tomb-area')
    const name = () => wrapper.find('.level-file h3').text()
    expect(name()).toBe('Tomb Area')
    for (const level of levels) {
      await router.push(levelPath(level.id))
      expect(router.currentRoute.value.name, level.name).toBe('level')
      expect(name()).toBe(level.name)
      expect(wrapper.find('.level-file__facts').text()).toContain(level.unlock)
      expect(pageMeta(router.currentRoute.value).title).toContain(level.name)
    }
    await wrapper.findAll('.level-chip')[1].trigger('click')
    await flushPromises()
    expect(router.currentRoute.value.path).toBe(levelPath(levels[1].id))
    await wrapper.find('[aria-label="Next arena"]').trigger('click')
    await flushPromises()
    expect(router.currentRoute.value.path).toBe(levelPath(levels[2].id))
    await router.push('/levels/nowhere')
    expect(router.currentRoute.value.path).toBe('/levels')
    wrapper.unmount()
  })

  it('closes the level gallery and steps through its clips', async () => {
    const { wrapper } = await mountGuide()
    const clips = levels[0].parts.flatMap(part => part.clips)
    const dialog = () => document.body.querySelector<HTMLElement>('[role="dialog"]')
    await wrapper.find('.level-part__clips button').trigger('click')
    expect(dialog()!.querySelector('video')).not.toBeNull()
    expect(dialog()!.textContent).toContain(`1 of ${clips.length}`)
    dialog()!.querySelector<HTMLButtonElement>('[aria-label="Next"]')!.click()
    await wrapper.vm.$nextTick()
    expect(dialog()!.textContent).toContain(clips[1].name)
    dialog()!.querySelector<HTMLButtonElement>('[aria-label="Close gallery"]')!.click()
    await wrapper.vm.$nextTick()
    expect(dialog()).toBeNull()
    wrapper.unmount()
  })

  it('walks through each part of a level, and opens its pictures and clips in the gallery', async () => {
    const { wrapper } = await mountGuide()
    const parts = levels[0].parts
    const cards = wrapper.find('#level-file').findAll('.level-part')
    expect(wrapper.findAll('.level-file__parts strong').map(node => node.text())).toEqual(parts.map(part => part.name))
    expect(cards.map(card => card.find('h4').text())).toEqual(parts.map(part => part.name))
    expect(cards.map(card => card.findAll('.level-part__copy li').length)).toEqual(parts.map(part => part.tips.length))
    expect(cards.map(card => card.findAll('video').length)).toEqual(parts.map(part => part.clips.length))

    const dialogText = () => document.body.querySelector('[role="dialog"]')!.textContent
    await cards[2].find('.level-part__picture').trigger('click')
    expect(dialogText()).toContain('Ruins')
    expect(dialogText()).toContain('Stage 3')
    document.body.querySelector<HTMLButtonElement>('[aria-label="Close gallery"]')!.click()
    await wrapper.vm.$nextTick()

    await cards[1].findAll('.level-part__clips button')[1].trigger('click')
    expect(dialogText()).toContain(parts[1].clips[1].name)
    expect(dialogText()).toContain('Stage 2')
    wrapper.unmount()
  })

  it('selects a boss from the nav grid and updates the details below it, like the characters and levels sections', async () => {
    const { wrapper } = await mountGuide()
    const bossSubsection = wrapper.find('#enemies').findAll('.subsection')[1]
    expect(bossSubsection.find('.subsection__title').text()).toBe('Bosses')
    expect(bossSubsection.find('.entity-file h3').text()).toBe(bosses[0].name)

    const secondBoss = bosses[1]
    const chip = bossSubsection.findAll('.entity-chip').find(button => button.text().includes(secondBoss.name))!
    await chip.trigger('click')
    expect(bossSubsection.find('.entity-file h3').text()).toBe(secondBoss.name)
    expect(bossSubsection.find('.entity-file').text()).toContain(secondBoss.description)
    expect(chip.attributes('aria-current')).toBe('true')
    wrapper.unmount()
  })

  it('steps back and forth through bosses with the big corner arrows on the entity file, wrapping at the ends', async () => {
    const { wrapper } = await mountGuide()
    const bossSubsection = wrapper.find('#enemies').findAll('.subsection')[1]
    expect(bossSubsection.find('.entity-file h3').text()).toBe(bosses[0].name)

    await bossSubsection.find('[aria-label="Previous boss"]').trigger('click')
    expect(bossSubsection.find('.entity-file h3').text()).toBe(bosses[bosses.length - 1].name)

    await bossSubsection.find('[aria-label="Next boss"]').trigger('click')
    expect(bossSubsection.find('.entity-file h3').text()).toBe(bosses[0].name)
    wrapper.unmount()
  })

  it('shows a written-up boss fight with its own gallery and a link to its level', async () => {
    const { wrapper } = await mountGuide()
    const file = wrapper.find('#enemies').findAll('.entity-file')[1]
    const fight = bosses[0].fight
    expect(file.find('.level-file__facts a').attributes('href')).toBe('/levels/pharaoh-walker-area')
    const parts = file.findAll('.level-part')
    expect(parts.map(part => part.find('h4').text())).toEqual(fight.map(part => part.name))
    expect(parts[0].find('.level-part__length').text()).toBe(fight[0].length)
    expect(wrapper.findAll('#boss-part-1')).toHaveLength(1)

    await parts[1].findAll('.level-part__clips button')[0].trigger('click')
    const dialog = document.body.querySelector('.level-dialog')!
    expect(dialog.textContent).toContain('Pharaoh Walker')
    expect(dialog.textContent).toContain(fight[1].clips[0].name)
    expect(dialog.textContent).not.toContain('Stage')
    wrapper.unmount()
  })

  it('gives the Enemies subsection the same nav-plus-details pattern', async () => {
    const { wrapper } = await mountGuide()
    const enemySubsection = wrapper.find('#enemies').findAll('.subsection')[0]
    expect(enemySubsection.find('.subsection__title').text()).toBe('Enemies')
    const chips = enemySubsection.findAll('.entity-chip')
    expect(chips.length).toBeGreaterThan(1)
    const chipNames = chips.map(chip => chip.findAll('span').at(-1)!.text())
    expect(enemySubsection.find('.entity-file h3').text()).toBe(chipNames[0])

    await chips[1].trigger('click')
    expect(enemySubsection.find('.entity-file h3').text()).toBe(chipNames[1])
    const enemy = enemies[1]
    expect(enemySubsection.find('.entity-file').text()).toContain(enemy.description)
    expect(enemySubsection.find('.level-file__facts a').attributes('href')).toBe('/levels/chaos-area')
    const parts = enemySubsection.findAll('.level-part')
    expect(parts.map(part => part.find('h4').text())).toEqual(enemy.fight.map(part => part.name))
    expect(wrapper.findAll('#enemy-part-1')).toHaveLength(1)

    await parts[1].find('.level-part__clips button').trigger('click')
    const dialog = document.body.querySelector('.level-dialog')!
    expect(dialog.textContent).toContain(enemy.name)
    expect(dialog.textContent).toContain(enemy.fight[1].clips[0].name)
    wrapper.unmount()
  })

  it('steps back and forth through enemies with the big corner arrows on the entity file, wrapping at the ends', async () => {
    const { wrapper } = await mountGuide()
    const enemySubsection = wrapper.find('#enemies').findAll('.subsection')[0]
    const firstName = enemySubsection.find('.entity-file h3').text()

    await enemySubsection.find('[aria-label="Previous enemy"]').trigger('click')
    const lastName = enemySubsection.find('.entity-file h3').text()
    expect(lastName).not.toBe(firstName)

    await enemySubsection.find('[aria-label="Next enemy"]').trigger('click')
    expect(enemySubsection.find('.entity-file h3').text()).toBe(firstName)
    wrapper.unmount()
  })

  it('opens a history picture in a near-fullscreen lightbox and closes it', async () => {
    const { wrapper } = await mountGuide()
    await wrapper.find('.history-card__picture').trigger('click')
    const dialog = document.body.querySelector<HTMLElement>('[role="dialog"]')
    expect(dialog).not.toBeNull()
    expect(dialog!.querySelector('img')?.getAttribute('src')).toBe('/media/levels/blue-sky/cover.webp')
    dialog!.querySelector<HTMLButtonElement>('[aria-label="Close image"]')!.click()
    await wrapper.vm.$nextTick()
    expect(document.body.querySelector('[role="dialog"]')).toBeNull()
    wrapper.unmount()
  })

  it('explains the game with cards that have clips behind the text, match steps and live counts', async () => {
    const { wrapper } = await mountGuide()
    const overview = wrapper.find('#about-the-game')
    const cards = overview.findAll('.flip-card')
    expect(cards).toHaveLength(4)
    for (const card of cards) expect(card.find('.flip-card__face--back video').attributes('aria-hidden')).toBe('true')
    for (const video of overview.findAll('video')) {
      expect(existsSync(`public${video.attributes('src')}`), video.attributes('src')).toBe(true)
      expect(existsSync(`public${video.attributes('poster')}`), video.attributes('poster')).toBe(true)
    }
    expect(overview.findAll('.overview__steps li')).toHaveLength(3)
    expect(overview.findAll('.overview__stats strong').map(stat => stat.text())).toEqual(['2–4', '14', '121', '11'])
    wrapper.unmount()
  })

  it('shows everything in About Us at once, with real links and a way to report mistakes', async () => {
    const { wrapper } = await mountGuide()
    const about = wrapper.find('#about')
    expect(about.findAll('.about__methods li')).toHaveLength(4)
    const links = about.findAll('a[target="_blank"]')
    expect(links.length).toBeGreaterThan(8)
    for (const link of links) expect(link.attributes('href'), link.text()).toMatch(/^https:\/\//)
    expect(about.find('.about__contact .button').attributes('href')).toBe('mailto:contact@ps2fg.com?subject=Field%20Guide%20correction')
    expect(about.text()).toContain('not affiliated with or endorsed by Capcom')
    expect(about.text()).not.toContain('Contact info here')
    wrapper.unmount()
  })
})
