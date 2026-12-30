import { characters } from '@/data/world'
import type { CharacterRecord } from '@/data/world'

export const fighterSlug = (id: CharacterRecord['id']) => id.replace(/^character-/, '')
export const fighterPath = (id: CharacterRecord['id']) => `/characters/${fighterSlug(id)}`
export const fighterFromSlug = (slug: unknown) => characters.find(character => fighterSlug(character.id) === slug)
