import { levels } from '@/data/world'
import type { LevelRecord } from '@/data/world'

export const levelSlug = (id: LevelRecord['id']) => id.replace(/^level-/, '')
export const levelPath = (id: LevelRecord['id']) => `/levels/${levelSlug(id)}`
export const levelFromSlug = (slug: unknown) => levels.find(level => levelSlug(level.id) === slug)
