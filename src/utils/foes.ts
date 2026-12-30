import { bosses, enemies } from '@/data/world'

type FoeId = (typeof enemies)[number]['id'] | (typeof bosses)[number]['id']

/** Enemies and bosses share one set of addresses, `/enemies/<name>`. */
export const foeSlug = (id: FoeId) => id.replace(/^(enemy|boss)-/, '')
export const foePath = (id: FoeId) => `/enemies/${foeSlug(id)}`
export const enemyFromSlug = (slug: unknown) => enemies.find(enemy => foeSlug(enemy.id) === slug)
export const bossFromSlug = (slug: unknown) => bosses.find(boss => foeSlug(boss.id) === slug)
