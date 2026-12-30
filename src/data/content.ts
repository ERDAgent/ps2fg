export const sections = [
  { id: 'home', label: 'Home' },
  { id: 'about-the-game', label: 'About the Game' },
  { id: 'how-to-play', label: 'How to Play' },
  { id: 'items', label: 'Items' },
  { id: 'recipes', label: 'Recipes' },
  { id: 'characters', label: 'Characters' },
  { id: 'levels', label: 'Levels' },
  { id: 'enemies', label: 'Enemies' },
  { id: 'unlocks', label: 'Unlocks' },
  { id: 'history', label: 'History' },
  { id: 'about', label: 'About Us' },
] as const

export type SectionId = typeof sections[number]['id']

// Keep navigation copy here; entity records live only in their canonical modules.
export { items } from '@/data/index'
export { bosses, enemies, characters, levels } from '@/data/world'
export { getUnlockGuide, unlockGuides } from '@/data/unlocks'
export type { ItemRecord as Item } from '@/data/types'
export type { BossRecord, CharacterRecord as Character, LevelRecord as Level } from '@/data/world'
export type { PlatformUnlockGuide, UnlockCategory, UnlockStep } from '@/data/unlocks'

/** Our other Power Stone projects, linked from the main navigation. */
export const sisterSites = [
  { id: 'level-editor', label: 'Level Editor', url: 'https://erle.ps2fg.com' },
  { id: 'arcstone', label: 'ArcStone', url: 'https://arcstone.online' },
] as const
