import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { createMemoryHistory, createRouter } from 'vue-router'
import RecipeLookup from '@/components/RecipeLookup.vue'
import { getRecipesForResult, items } from '@/data'
import { routes } from '@/router'

function mountLookup() {
  const pinia = createPinia()
  setActivePinia(pinia)
  const router = createRouter({ history: createMemoryHistory(), routes })
  return mount(RecipeLookup, { attachTo: document.body, global: { plugins: [pinia, router] } })
}

async function searchAndSelect(wrapper: ReturnType<typeof mountLookup>, query: string) {
  const input = wrapper.find<HTMLInputElement>('#recipe-search')
  await input.setValue(query)
  await input.trigger('keydown', { key: 'Enter' })
  return input
}

describe('recipe lookup', () => {
  it('searches case-insensitively and selects by keyboard without moving input focus', async () => {
    const wrapper = mountLookup()
    const input = wrapper.find<HTMLInputElement>('#recipe-search')
    input.element.focus()
    await input.setValue('mAcHiNe GuN')
    expect(wrapper.findAll('.recipe-option')).toHaveLength(1)
    await input.trigger('keydown', { key: 'Enter' })
    expect(wrapper.find('.recipe-result-heading h3').text()).toBe('Machine Gun')
    expect(document.activeElement).toBe(input.element)
    expect(wrapper.findAll('.resolved-recipe')).toHaveLength(getRecipesForResult('item-machinegun').length)
    wrapper.unmount()
  })

  it('uses arrow keys to change the active result while focus remains in search', async () => {
    const wrapper = mountLookup()
    const input = wrapper.find<HTMLInputElement>('#recipe-search')
    input.element.focus()
    await input.setValue('gun')
    const firstActive = input.attributes('aria-activedescendant')
    await input.trigger('keydown', { key: 'ArrowDown' })
    expect(input.attributes('aria-activedescendant')).not.toBe(firstActive)
    expect(document.activeElement).toBe(input.element)
    await input.trigger('keydown', { key: 'Enter' })
    expect(document.activeElement).toBe(input.element)
    wrapper.unmount()
  })

  it('shows every resolved alternative in canonical order with media and no provenance', async () => {
    const wrapper = mountLookup()
    await searchAndSelect(wrapper, 'Gun')
    const expected = getRecipesForResult('item-gun')
    const cards = wrapper.findAll('.resolved-recipe')
    expect(cards).toHaveLength(expected.length)
    expect(cards.map(card => card.find('h4').text())).toEqual(expected.map((_, index) => `Recipe ${index + 1}`))
    expect(wrapper.find('.resolved-recipes').text()).toContain('Iron')
    expect(wrapper.find('.resolved-recipes').text()).toContain('Flame Element')
    expect(cards[0].text()).not.toContain('Iron + Flame Element')
    expect(cards[0].text()).not.toContain('item-1|1|Iron + Flame Element')
    expect(cards[0].text()).not.toContain('Source:')
    expect(cards[0].find('.recipe-provenance').exists()).toBe(false)
    expect(cards[0].findAll('img').length).toBeGreaterThan(0)
    wrapper.unmount()
  })

  it('shows the success chance and what each mix can give', async () => {
    const wrapper = mountLookup()
    await searchAndSelect(wrapper, 'Machine Gun')
    const card = wrapper.findAll('.resolved-recipe').find(recipe => recipe.find('.recipe-odds__surprise').exists())!
    expect(card.find('.resolved-recipe__heading').text()).toMatch(/^Recipe \d+.*\d+%/)
    expect(card.find('.recipe-odds__result').text()).toContain('Machine Gun')
    expect(card.find('.recipe-odds__fail').text()).toContain('Coupon')
    wrapper.unmount()
  })

  it('lists card and surprise sources for an item that no recipe aims for', async () => {
    const wrapper = mountLookup()
    await searchAndSelect(wrapper, 'Frozen Tuna')
    expect(wrapper.find('.resolved-recipe').exists()).toBe(false)
    expect(wrapper.find('.other-ways').text()).toContain('Surprise Card')
    expect(wrapper.find('.other-ways details').text()).toContain('normally makes')
    wrapper.unmount()
  })

  it('hides the recipe note when none is recorded and always hides resolved source provenance', async () => {
    const wrapper = mountLookup()
    await searchAndSelect(wrapper, 'Homing Missile')
    expect(wrapper.find('.recipe-result-note').exists()).toBe(false)
    expect(wrapper.text()).not.toContain('Source:')
    expect(wrapper.text()).not.toContain('item-8|')
    expect(wrapper.find('.recipe-provenance').exists()).toBe(false)
    wrapper.unmount()
  })

  it('provides clear no-recipe and no-match states', async () => {
    const wrapper = mountLookup()
    await searchAndSelect(wrapper, 'Light Stone')
    expect(wrapper.find('.recipe-empty--detail').text()).toContain('Can’t Be Mixed')
    await wrapper.find('#recipe-search').setValue('not in this catalog')
    expect(wrapper.find('.recipe-options [role="status"]').text()).toContain('No Items Found')
    wrapper.unmount()
  })

  it('exposes the complete selectable result catalog synchronously', () => {
    const wrapper = mountLookup()
    expect(wrapper.findAll('.recipe-option')).toHaveLength(items.length)
    expect(wrapper.findAll('.recipe-option').every(option => option.attributes('role') === 'option')).toBe(true)
    wrapper.unmount()
  })

  it('uses human-readable item numbers and canonical selected type context', async () => {
    const wrapper = mountLookup()
    expect(wrapper.find('.recipe-option small').text()).toBe('Item 1 · Shooting')
    await searchAndSelect(wrapper, '001')
    expect(wrapper.find('.recipe-result-heading .eyebrow').text()).toBe('Shooting · #001')
    wrapper.unmount()
  })

  it('clears query, selection, and active option while restoring input focus', async () => {
    const wrapper = mountLookup()
    const input = await searchAndSelect(wrapper, 'Gun')
    await wrapper.find('.search-field__clear').trigger('click')
    expect(input.element.value).toBe('')
    expect(wrapper.find('.recipe-result-heading').exists()).toBe(false)
    expect(input.attributes('aria-activedescendant')).toBeUndefined()
    expect(document.activeElement).toBe(input.element)
    wrapper.unmount()
  })

  it('selects an option by click without rewriting the query or narrowing the option list', async () => {
    const wrapper = mountLookup()
    const input = wrapper.find<HTMLInputElement>('#recipe-search')
    input.element.focus()
    await input.setValue('gun')
    const optionsBefore = wrapper.findAll('.recipe-option')
    expect(optionsBefore.length).toBeGreaterThan(1)
    const rayGunOption = optionsBefore.find(option => option.text().includes('Ray Gun'))
    await rayGunOption!.trigger('click')
    expect(input.element.value).toBe('gun')
    expect(wrapper.findAll('.recipe-option')).toHaveLength(optionsBefore.length)
    expect(wrapper.find('.recipe-result-heading h3').text()).toBe('Ray Gun')
    expect(document.activeElement).toBe(rayGunOption!.element)
    wrapper.unmount()
  })

  it('renders material PNG imagery in formulas', async () => {
    const wrapper = mountLookup()
    await searchAndSelect(wrapper, 'Gun')
    expect(wrapper.findAll('.recipe-entity img').some(image => image.attributes('src').startsWith('/media/materials/'))).toBe(true)
    wrapper.unmount()
  })

  it('selects an ingredient in the results list via its recipe-entity book icon, but only offers that link for items', async () => {
    const wrapper = mountLookup()
    await searchAndSelect(wrapper, 'Machine Gun')
    const gunEntity = wrapper.findAll('.recipe-entity').find(entity => entity.text().includes('Gun') && !entity.text().includes('Gunpowder'))!
    const gunpowderEntity = wrapper.findAll('.recipe-entity').find(entity => entity.text().includes('Gunpowder'))!
    expect(gunEntity.find('.recipe-entity__link--recipe').exists()).toBe(true)
    expect(gunpowderEntity.find('.recipe-entity__link--recipe').exists()).toBe(false)
    await gunEntity.find('.recipe-entity__link--recipe').trigger('click')
    expect(wrapper.find('.recipe-result-heading h3').text()).toBe('Gun')
    expect((wrapper.find('#recipe-search').element as HTMLInputElement).value).toBe('Machine Gun')
    wrapper.unmount()
  })
})
