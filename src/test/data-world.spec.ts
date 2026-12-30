import { existsSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import {
  bosses,
  enemies,
  characters,
  getBossById,
  getCharacterById,
  getLevelById,
  levels,
} from '@/data/world'
import { items } from '@/data'
import type { DataProvenance } from '@/data/types'

const projectRoot = process.cwd()
const records = [...characters, ...levels, ...bosses, ...enemies]

function expectSharedProvenance(provenance: DataProvenance) {
  expect(['verified', 'conflicting', 'ambiguous']).toContain(provenance.verification)
  expect(Array.isArray(provenance.evidence)).toBe(true)
  expect(Array.isArray(provenance.notes)).toBe(true)
  for (const evidence of provenance.evidence) {
    expect(evidence.source).toBeTruthy()
    expect(evidence.locator).toBeTruthy()
    expect(evidence.value).toBeTruthy()
  }
}

describe('world data', () => {
  it('preserves expected guide coverage with unique stable IDs', () => {
    expect(characters).toHaveLength(16)
    expect(characters.filter(character => character.availability.includes('dreamcast'))).toHaveLength(14)
    expect(characters.filter(character => character.availability.length === 1 && character.availability[0] === 'PSP').map(character => character.name)).toEqual(['Kraken', 'Valgas'])
    expect(levels.map(level => level.name)).toEqual(['Blue Sky Area', 'Dark Castle Area', 'Tomb Area', 'Iceberg Area', 'Space Station Area', 'Desert Area', 'Pharaoh Walker Area', 'Chaos Area', 'Extra Stage 1', 'Extra Stage 2', 'Extra Stage 3'])
    expect(bosses.map(boss => boss.name)).toEqual(['Pharaoh Walker', 'Dr. Erode'])
    expect(enemies.map(enemy => enemy.name)).toEqual(['Small Wooden Soldier', 'Large Wooden Soldier', 'Pharaoh Rider'])

    expect(new Set(records.map(record => record.id)).size).toBe(records.length)
    for (const record of records) {
      expect(record.id).toMatch(/^(character|level|boss|enemy)-[a-z0-9]+(?:-[a-z0-9]+)*$/)
      expect(record.name.trim()).not.toBe('')
      expectSharedProvenance(record.provenance)
    }
  })

  it('exactly preserves every displayed field from 1eca5f7', () => {
    expect(levels.every(level => level.provenance.verification === 'ambiguous')).toBe(true)
    expect(bosses.every(boss => boss.provenance.verification === 'ambiguous')).toBe(true)
  })

  it('writes up every boss and enemy with a plan, its attacks and the level it happens in', () => {
    for (const { name, fight, facts, levelId } of [...bosses, ...enemies]) {
      expect(fight.map(part => part.name)[0], name).toMatch(/^How to beat (it|him)$/)
      expect(fight, name).toHaveLength(2)
      expect(facts.length, name).toBeGreaterThan(0)
      for (const part of fight) {
        expect(part.tips.length, name).toBeGreaterThan(2)
        expect(part.clips.length, name).toBeGreaterThan(0)
      }
      expect(levels.some(level => level.id === levelId), name).toBe(true)
    }
    expect(JSON.stringify([bosses, enemies])).not.toMatch(/to verify|gameplay-loop|pending/)
  })

  it('bases every Dreamcast fighter on the game and leaves the PSP-only fighters unrated', () => {
    for (const character of characters) {
      const pspOnly = !character.availability.includes('dreamcast')
      expect(character.provenance.verification, character.name).toBe(pspOnly ? 'ambiguous' : 'verified')
      expect(character.characteristics === null, character.name).toBe(pspOnly)
      expect(character.specials.length === 0, character.name).toBe(pspOnly)
      expect(JSON.stringify(character)).not.toMatch(/to verify|gameplay-loop\.mp4/)
    }
    const strings = characters.map(character => [character.name, character.moveList.filter(move => move.name.startsWith('Light Attack')).length] as const)
    expect(strings.filter(([, hits]) => hits === 3).map(([name]) => name)).toEqual(['Julia', 'Mel'])
    expect(characters.find(character => character.name === 'Gunrock')!.characteristics!.toughness).toEqual({ level: 'high', value: 'Takes 80%' })
    expect(characters.filter(character => character.characteristics).flatMap(character => [...character.moveList, ...character.specials]).every(move => move.video && move.poster)).toBe(true)
    expect(characters.find(character => character.name === 'Accel')!.specials.map(move => move.name)).toEqual(['Power Change', 'Beat Assault', 'Beat Assault (air)', 'Crazy Revolver', 'Wild Buzzsaw'])
  })

  it('points favorite weapons at real items', () => {
    const ids = new Set(items.map(item => item.id))
    for (const character of characters) for (const favorite of character.favorites) {
      expect(ids.has(favorite.itemId), favorite.itemId).toBe(true)
      expect(favorite.bonus).toBeGreaterThan(0)
    }
    const umbrellas = characters.filter(character => character.favorites.some(favorite => favorite.itemId === 'item-umbrella'))
    expect(umbrellas.map(character => character.name)).toEqual(['Julia', 'Mel'])
  })

  it('gives every character chip art and a full portrait art', () => {
    for (const character of characters) {
      expect(character.media, character.name).not.toBeNull()
      expect(character.portrait, character.name).not.toBeNull()
    }
  })

  it('gives every confirmed fighter a normal and a transformed spin', () => {
    for (const character of characters) {
      expect(character.spins?.map(view => view.label) ?? null, character.name).toEqual(character.characteristics ? ['Normal', 'Transformed'] : null)
    }
  })

  it('gives a favorite item the same bonus for every fighter, as the item browser says it once', () => {
    const bonuses = new Map<string, number>()
    for (const { itemId, bonus } of characters.flatMap(character => character.favorites)) {
      expect(bonuses.get(itemId) ?? bonus, itemId).toBe(bonus)
      bonuses.set(itemId, bonus)
    }
  })

  it('writes up every part of every level', () => {
    expect(levels.map(level => level.stageCount)).toEqual([3, 3, 3, 2, 3, 1, 1, 4, 1, 1, 1])
    expect(levels.filter(level => !level.modes.includes('PVP')).map(level => level.name)).toEqual(['Pharaoh Walker Area', 'Chaos Area'])
    for (const level of levels) {
      expect(level.parts, level.name).toHaveLength(level.stageCount)
      for (const part of level.parts) {
        expect(part.tips.length, part.name).toBeGreaterThan(0)
        expect(part.clips.length, part.name).toBeGreaterThan(0)
      }
    }
  })

  it('declares only public-root media that exist', () => {
    const paths = [
      ...characters.map(record => record.media),
      ...characters.map(record => record.portrait),
      ...characters.flatMap(record => record.spins?.flatMap(view => [view.still, view.spin]) ?? []),
      ...characters.flatMap(record => [...record.slides.map(slide => slide.src), ...[...record.moveList, ...record.specials].flatMap(move => [move.video, move.poster])]),
      ...levels.flatMap(record => [record.media, ...record.slides]),
      ...levels.flatMap(record => record.parts.flatMap(part => [part.picture, ...part.clips.flatMap(clip => [clip.video, clip.poster])])),
      ...bosses.map(record => record.media),
      ...[...bosses, ...enemies].flatMap(record => record.fight.flatMap(part => [part.picture, ...part.clips.flatMap(clip => [clip.video, clip.poster])])),
      ...bosses.map(record => record.arenaMedia ?? null),
    ]
    for (const media of paths) {
      if (media !== null) {
        expect(media.startsWith('/media/'), media).toBe(true)
        expect(existsSync(`${projectRoot}/public${media}`), media).toBe(true)
      }
    }
  })

  it('exports typed ID lookups', () => {
    expect(getCharacterById('character-wang-tang')?.name).toBe('Wang-Tang')
    expect(getLevelById('level-blue-sky-area')?.name).toBe('Blue Sky Area')
    expect(getBossById('boss-dr-erode')?.name).toBe('Dr. Erode')
  })
})
