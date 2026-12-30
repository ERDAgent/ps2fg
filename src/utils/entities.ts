import { essences, getEntityById, goods, items, materials } from '@/data'
import type { EntityId } from '@/data/types'

const slugFromName = (name: string) => name.toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

const slugs = new Map([...items, ...materials, ...essences, ...goods].map(record => [slugFromName(record.name), record.id as EntityId]))

/** Slugs come from names, not ids: an item and a material can share an id's ending, but never a name. */
export const entitySlugs = [...slugs.keys()]
export const entityPath = (id: EntityId) => `/items/${slugFromName(getEntityById(id)!.name)}`
export const entityFromSlug = (slug: unknown) => {
  const id = slugs.get(slug as string)
  return id && getEntityById(id)
}
