import { getModeGuides, getPlatformGuide, modeGuides, platformGuides, playGuides } from '@/data/gettingStarted'
import type { ModeGuide } from '@/data/gettingStarted'
import { getUnlockGuide, unlockGuides } from '@/data/unlocks'
import type { PlatformUnlockGuide } from '@/data/unlocks'

/** Unlock guides open on this section, so its address can leave it out. */
export const FIRST_UNLOCK_SECTION = 'characters'

export const systemPath = (id: string) => `/how-to-play/system/${id}`
export const venuePath = (id: string) => `/how-to-play/venue/${playGuides.find(guide => guide.id === id)!.slug}`
export const venueFromSlug = (slug: unknown) => playGuides.find(guide => guide.slug === slug)

/** Systems share mode names, so the address names the system unless it's the first one with that mode. */
export function modePath(mode: ModeGuide) {
  const path = `/how-to-play/mode/${mode.slug}`
  return modeFromSlug(mode.slug)?.id === mode.id ? path : `${path}?system=${mode.platform}`
}
export function modeFromSlug(slug: unknown, system?: unknown) {
  return getModeGuides(system as string).find(mode => mode.slug === slug) ?? modeGuides.find(mode => mode.slug === slug)
}

export const unlockPath = (platform: string, section?: string) =>
  `/unlocks/${platform}${section && section !== FIRST_UNLOCK_SECTION ? `/${section}` : ''}`

export const systemName = (guide: { title: string }) => guide.title === 'Arcade' ? 'How to Play in the Arcade' : `How to Play on ${guide.title}`
export function modeName(mode: ModeGuide) {
  if (mode.platform === 'arcade') return mode.title
  return `${mode.title.endsWith('Mode') ? mode.title : `${mode.title} Mode`} on ${getPlatformGuide(mode.platform)!.title}`
}
export const venueName = (guide: { slug: string; title: string }) =>
  guide.slug === 'local' ? 'How to Play Locally' : `How to Play Online with ${guide.title}`
export const unlocksName = (guide: PlatformUnlockGuide, section?: string) => {
  const category = guide.categories.find(({ id }) => id === section)
  return `${guide.title} Unlocks${category ? `: ${category.label}` : ''}`
}

/** Name and summary of the guide an address opens, for the browser tab and search results. */
export function guideMeta(params: Record<string, unknown>, query: Record<string, unknown> = {}) {
  const system = getPlatformGuide(params.system as string)
  if (system) return { name: systemName(system), intro: system.intro }
  const mode = modeFromSlug(params.mode, query.system)
  if (mode) return { name: modeName(mode), intro: mode.intro }
  const venue = venueFromSlug(params.venue)
  if (venue) return { name: venueName(venue), intro: venue.intro }
  const unlocks = getUnlockGuide(params.unlockSystem as string)
  if (!unlocks) return null
  const section = unlocks.categories.find(category => category.id === params.unlockSection)
  // The sections of one system share an introduction, so each lists its own steps instead.
  const intro = section?.steps.length ? `${section.steps.map(step => step.title).join('. ')}.` : unlocks.intro
  return { name: unlocksName(unlocks, section?.id), intro }
}

/** Links to every guide in a section whose tabs are buttons. */
export const guideLinks = {
  'how-to-play': [
    ...platformGuides.map(guide => ({ name: systemName(guide), path: systemPath(guide.id) })),
    ...modeGuides.map(guide => ({ name: modeName(guide), path: modePath(guide) })),
    ...playGuides.map(guide => ({ name: venueName(guide), path: venuePath(guide.id) })),
  ],
  unlocks: unlockGuides.flatMap(guide => guide.categories.map(({ id }) => ({ name: unlocksName(guide, id), path: unlockPath(guide.platform, id) }))),
}
