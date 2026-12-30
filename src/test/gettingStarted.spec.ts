import { existsSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { getModeGuides, modeGuides, platformGuides, playGuides } from '@/data/gettingStarted'
import { routes } from '@/router'
import { createMemoryHistory, createRouter } from 'vue-router'

const all = [...platformGuides, ...modeGuides, ...playGuides]

describe('Getting Started guides', () => {
  it('gives every platform at least one mode', () => {
    for (const platform of platformGuides) expect(getModeGuides(platform.id).length, platform.id).toBeGreaterThan(0)
  })

  it('uses unique ids and real content', () => {
    expect(new Set(all.map(guide => guide.id)).size).toBe(all.length)
    for (const guide of all) {
      expect(guide.steps.length, guide.id).toBeGreaterThan(2)
      expect(JSON.stringify(guide), guide.id).not.toMatch(/to verify|queued for a future|Mode [12]"|Home computer/)
    }
  })

  it('points at pages and images that exist', () => {
    const router = createRouter({ history: createMemoryHistory(), routes })
    for (const guide of all) {
      for (const step of guide.steps) {
        if (step.link && 'to' in step.link) expect(router.resolve(step.link.to).matched[0].redirect, step.link.to).toBeUndefined()
        if (step.link && 'href' in step.link) expect(step.link.href).toMatch(/^https:\/\//)
      }
      for (const image of [guide.image, ...guide.steps.map(step => step.image)]) {
        if (image) expect(existsSync(`public${image}`), image).toBe(true)
      }
    }
  })

  // The Dreamcast code shows these labels on the Original Mode setup screen for 2, 3 and 4 teams.
  it('keeps the team battle formats in Original Mode, not under Arcade', () => {
    const original = modeGuides.find(guide => guide.id === 'dreamcast-original')!
    expect(original.steps.filter(step => step.image)).toHaveLength(3)
    expect(getModeGuides('arcade').map(guide => guide.label)).toEqual(['Arcade Run'])
  })
})
