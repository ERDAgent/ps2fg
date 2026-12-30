import characterData from './characters.json'
import levelData from './levels.json'
import bossData from './bosses.json'
import enemyData from './enemies.json'
import type { DataProvenance, ItemRecord, MediaRecord } from './types'

export type MoveType = 'standard' | 'unique'
export type CharacteristicLevel = 'low' | 'medium' | 'high'

/** A null `video` means the move has no clip yet. */
interface ClipRecord {
  readonly name: string
  /** Default Dreamcast buttons; null where the input isn't confirmed. */
  readonly input: string | null
  readonly video: string | null
  readonly poster: string | null
}

export interface MoveRecord extends ClipRecord {
  readonly type: MoveType
}

export interface SpecialMoveRecord extends ClipRecord {
  readonly kind: string
}

export interface Characteristic {
  readonly level: CharacteristicLevel
  /** Speed and jump are compared with Falcon; toughness is the share of damage taken. */
  readonly value: string
}

export interface CharacterCharacteristics {
  readonly attack: Characteristic
  readonly toughness: Characteristic
  readonly speed: Characteristic
  readonly jump: Characteristic
}

export interface FavoriteWeapon {
  readonly itemId: ItemRecord['id']
  /** Extra damage, in percent. */
  readonly bonus: number
}

export interface CharacterRecord extends MediaRecord {
  readonly id: `character-${string}`
  readonly name: string
  readonly title: string | null
  readonly tagline: string
  readonly story: string
  readonly playstyle: string
  readonly keywords: readonly string[]
  readonly moveList: readonly MoveRecord[]
  readonly specials: readonly SpecialMoveRecord[]
  /** Null for the PSP-only fighters, whose numbers aren't confirmed. */
  readonly characteristics: CharacterCharacteristics | null
  readonly favorites: readonly FavoriteWeapon[]
  readonly slides: readonly { readonly src: string; readonly label: string }[]
  /** Turning pictures for the portrait, or null where only the art exists. Every picture is 480 high; width is the frame's. */
  readonly spins: readonly { readonly label: string; readonly still: string; readonly spin: string; readonly width: number }[] | null
  readonly color: string
  readonly portrait: string | null
  readonly availability: readonly ('dreamcast' | 'PSP' | 'Arcade')[]
  readonly provenance: DataProvenance
}

export type LevelStageCount = 1 | 2 | 3 | 4
export type LevelMode = 'PVP' | 'PVE'

export interface LevelClip {
  readonly name: string
  readonly caption: string
  readonly video: string
  readonly poster: string
}

/** One area of a level, in the order the match moves through them. */
export interface LevelPart {
  readonly name: string
  readonly length: string
  readonly picture: string
  readonly summary: string
  readonly clips: readonly LevelClip[]
  readonly tips: readonly string[]
}

export interface LevelRecord {
  readonly id: `level-${string}`
  readonly name: string
  readonly description: string
  readonly media: string
  readonly slides: readonly string[]
  readonly parts: readonly LevelPart[]
  readonly stageCount: LevelStageCount
  /** PVE: the solo modes use it. PVP: players can pick it against each other. */
  readonly modes: readonly LevelMode[]
  readonly players: string
  readonly unlock: string
  readonly provenance: DataProvenance
}

interface EncounterRecord {
  readonly media: string
  readonly name: string
  readonly description: string
  readonly levelId: LevelRecord['id']
  readonly facts: readonly string[]
  /** How to win, then what to avoid; laid out like the parts of a level. */
  readonly fight: readonly LevelPart[]
  readonly provenance: DataProvenance
}

export interface BossRecord extends EncounterRecord {
  readonly id: `boss-${string}`
  readonly arenaMedia: string
}

export interface EnemyRecord extends EncounterRecord {
  readonly id: `enemy-${string}`
}

function deepFreeze<T>(value: T): Readonly<T> {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.freeze(value)
    for (const child of Object.values(value as Record<string, unknown>)) deepFreeze(child)
  }
  return value
}

export const characters = deepFreeze(characterData as CharacterRecord[])
export const levels = deepFreeze(levelData as LevelRecord[])
export const bosses = deepFreeze(bossData as BossRecord[])
export const enemies = deepFreeze(enemyData as EnemyRecord[])

const characterLookup = new Map(characters.map((record) => [record.id, record]))
const levelLookup = new Map(levels.map((record) => [record.id, record]))
const bossLookup = new Map(bosses.map((record) => [record.id, record]))

export const getCharacterById = (id: CharacterRecord['id']) => characterLookup.get(id)
export const getLevelById = (id: LevelRecord['id']) => levelLookup.get(id)
export const getBossById = (id: BossRecord['id']) => bossLookup.get(id)
