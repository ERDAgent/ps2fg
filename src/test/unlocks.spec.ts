import { existsSync } from 'node:fs'
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'
import UnlockGuide from '@/components/UnlockGuide.vue'
import { getUnlockGuide, unlockGuides } from '@/data/unlocks'
import { levels } from '@/data/world'
import { routes } from '@/router'

const rewards = (category: string) => getUnlockGuide('dreamcast')!.categories.find(entry => entry.id === category)!.rewards!

// Counts read from the US Dreamcast program code: round_record_cleared_character_unlocks in the
// FrescoFlacko/power-stone-2 decompilation. Community FAQs give different, wrong numbers.
describe('Dreamcast unlock counts', () => {
  it.each([[8, 'Pride'], [9, 'Mel']])('%i clears: %s', (count, name) => {
    expect(rewards('characters').find(reward => reward.name === name)?.cost).toBe(`${count} fighters cleared`)
  })

  it.each([
    [7, 'Desert Area'], [8, 'Pharaoh Walker Area'], [9, 'Chaos Area'],
    [10, 'Extra Stage 1'], [11, 'Extra Stage 2'], [12, 'Extra Stage 3'],
  ])('%i clears: %s', (count, stage) => {
    expect(rewards('stages').find(reward => reward.name === stage)?.cost).toBe(`${count} fighters cleared`)
    expect(levels.find(level => level.name === stage)?.unlock).toContain(`with ${count} different fighters`)
  })
})

describe('Unlock guide', () => {
  const router = createRouter({ history: createMemoryHistory(), routes })

  it('has a picture and a working link for every reward', () => {
    for (const { platform, categories } of unlockGuides) {
      for (const category of categories) {
        expect(existsSync(`public${category.image}`), category.image).toBe(true)
        for (const reward of category.rewards ?? []) {
          const label = `${platform} ${reward.name}`
          expect(existsSync(`public${reward.image}`), label).toBe(true)
          expect(router.resolve(reward.to).matched[0].redirect, label).toBeUndefined()
        }
      }
    }
  })

  it('switches sections and keeps the section when the platform changes', async () => {
    const wrapper = mount(UnlockGuide, { props: { guide: getUnlockGuide('dreamcast')! }, global: { plugins: [router] } })
    const names = () => wrapper.findAll('.unlock-reward strong').map(name => name.text())
    expect(names()).toEqual(['Pride', 'Mel'])
    await wrapper.findAll('[role="tab"]').find(tab => tab.text() === 'Stages')!.trigger('click')
    expect(names()).toHaveLength(6)
    await wrapper.setProps({ guide: getUnlockGuide('psp')! })
    expect(wrapper.find('h3').text()).toBe('PSP')
    expect(wrapper.find('[aria-selected="true"]').text()).toBe('Stages')
    expect(names()).toHaveLength(0)
    wrapper.unmount()
  })
})
