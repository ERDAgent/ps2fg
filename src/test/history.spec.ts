import { existsSync } from 'node:fs'
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'
import HistoryTimeline from '@/components/HistoryTimeline.vue'
import { designStories, historyEntries } from '@/data/history'
import { routes } from '@/router'

describe('history', () => {
  it('runs in date order, with a secure source for every claim and real pictures', () => {
    const dates = historyEntries.map(entry => entry.date)
    expect(dates).toEqual([...dates].sort())
    for (const entry of historyEntries) {
      expect(entry.sources.length, entry.title).toBeGreaterThan(0)
      for (const source of entry.sources) expect(source.href, entry.title).toMatch(/^https:\/\//)
      if (entry.picture) expect(existsSync(`public${entry.picture.src}`), entry.picture.src).toBe(true)
    }
    for (const story of designStories) expect(story.source.href, story.title).toMatch(/^https:\/\//)
  })

  it('links the original eight fighters to their pages', () => {
    const router = createRouter({ history: createMemoryHistory(), routes })
    const wrapper = mount(HistoryTimeline, { props: { entries: historyEntries }, global: { plugins: [router] } })
    const cast = wrapper.findAll('.history-card__cast a')
    expect(cast).toHaveLength(8)
    for (const link of cast) {
      expect(router.resolve(link.attributes('href')!).name).toBe('fighter')
      expect(existsSync(`public${link.find('img').attributes('src')}`)).toBe(true)
    }
    wrapper.unmount()
  })
})
