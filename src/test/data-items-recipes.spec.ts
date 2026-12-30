import { createHash } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import {
  essences,
  getEntityById,
  getItemByNumber,
  getRecipeById,
  getRecipesForResult,
  goods,
  items,
  materials,
  recipeExtraction,
  recipes,
} from '@/data'
import { cardMethods, hasAnySource, mixOutcomes, specialCardResults, surpriseSources } from '@/data/mixing'
import { matchesQuery } from '@/utils/search'

const projectRoot = process.cwd()
const rtfPath = `${projectRoot}/src/test/fixtures/List.rtf`

function decodeRtf(buffer: Buffer) {
  return buffer.toString('latin1')
    .replace(/\0/g, '')
    .replace(/\\'([0-9a-fA-F]{2})/g, (_, hex: string) => String.fromCharCode(Number.parseInt(hex, 16)))
    .replace(/\\par\b/g, '\n')
    .replace(/\\tab\b/g, '\t')
    .replace(/\\[a-zA-Z]+-?\d* ?/g, '')
    .replace(/\\([{}\\])/g, '$1')
    .replace(/[{}]/g, '')
}

function independentlyExtractLocators(buffer: Buffer) {
  const lines = decodeRtf(buffer).split(/\r?\n/).map(line => line.trim()).filter(Boolean)
  const locators: string[] = []
  let itemNumber: number | undefined
  let inRecipeRegion = false

  for (const line of lines) {
    const heading = /^Item#(\d+)$/i.exec(line)
    if (heading) {
      itemNumber = Number(heading[1])
      inRecipeRegion = true
      continue
    }
    if (itemNumber === undefined) continue
    if (/^(Other Ways:|Buy:|Description:)/i.test(line)) {
      inRecipeRegion = false
      continue
    }
    const numbered = inRecipeRegion ? /^(\d+)\.\s*(.+)$/.exec(line) : null
    if (numbered) {
      const formula = numbered[2].replace(/\s+/g, ' ').trim()
      locators.push(`item-${itemNumber}|${Number(numbered[1])}|${formula}`)
    }
  }
  return locators
}

describe('canonical item data', () => {
  it('covers every machine catalog record with unique stable IDs and numbers', () => {
    expect(items).toHaveLength(121)
    expect(materials).toHaveLength(22)
    expect(essences).toHaveLength(9)

    for (const collection of [items, materials, essences]) {
      expect(new Set(collection.map(record => record.id)).size).toBe(collection.length)
      expect(new Set(collection.map(record => record.number)).size).toBe(collection.length)
    }
    expect(getItemByNumber(1)?.id).toBe('item-gun')
    expect(essences.find(record => record.name === 'Special Card')?.id).toBe('essence-special')
  })

  it('declares only media files that exist and preserves absent art as null', () => {
    const records = [...items, ...materials, ...essences]
    for (const record of records) {
      if (record.media !== null) {
        expect(record.media.endsWith('.webp'), record.media).toBe(true)
        expect(existsSync(`${projectRoot}/public${record.media}`), record.media).toBe(true)
      }
    }
    expect(items.filter(record => record.media === null)).toHaveLength(0)
    expect(materials.filter(record => record.media === null)).toHaveLength(0)
    expect(essences.every(record => record.media !== null)).toBe(true)
    expect(new Set(items.map(record => record.media)).size).toBe(121)
    for (const item of items) expect(existsSync(`${projectRoot}/public${item.spin}`), item.spin).toBe(true)
    expect(materials.filter(record => record.media === null).map(record => record.number)).toEqual([])
  })

  // Values from the item tables in the US Dreamcast program.
  it('matches the game for names, levels, prices, and healing', () => {
    const find = (name: string) => [...items, ...materials, ...essences, ...goods].find(record => record.name === name)
    expect(getItemByNumber(47)?.name).toBe('Legendary Sword')
    expect(getItemByNumber(73)?.name).toBe('Banana')
    expect(getItemByNumber(78)?.level).toBe(6)
    expect(find("Emperor's Crown")).toMatchObject({ buyPrice: 20000000, sellPrice: 1000000 })
    expect(find('Scrap')).toMatchObject({ buyPrice: 10000, rarity: 'Common' })
    expect(find('Fire Dragon Element')).toMatchObject({ buyPrice: 400000, rarity: 'Rare' })
    expect(find('Roast Pork')).toMatchObject({ healing: 20 })
    expect(items.filter(item => item.healing !== null)).toHaveLength(10)
    expect(items.filter(item => item.mixNote?.startsWith('Give Mel'))).toHaveLength(10)
  })

  it('leaves no entry without an effect or category', () => {
    expect(goods).toHaveLength(23)
    for (const record of [...items, ...materials, ...essences, ...goods]) expect(record.effect, record.name).toBeTruthy()
    expect([...new Set(items.map(item => item.category))].sort()).toEqual(['Clothing', 'Food', 'Hitting', 'Movement', 'Shooting', 'Support', 'Throwing', 'Traps'])
    expect(items.filter(item => item.function === 'Unknown')).toEqual([])
  })

  it('finds entries by the names other guides use', () => {
    expect(items.filter(item => matchesQuery(item, 'hero axe')).map(item => item.name)).toEqual(["Brave Man's Axe"])
    expect(items.filter(item => matchesQuery(item, 'flamethrower')).map(item => item.name)).toEqual(['Flame Thrower'])
    expect(items.some(item => matchesQuery(item, '???'))).toBe(false)
  })

  it('retains source disagreements in provenance', () => {
    const homingMissile = getItemByNumber(8)!
    expect(homingMissile.name).toBe('Homing Missile')
    expect(homingMissile.spreadsheetName).toBe('Marking Missile')
    expect(homingMissile.provenance.verification).toBe('conflicting')
    expect(homingMissile.provenance.itemNotes).toEqual([])
    expect(homingMissile.provenance.recipeNotes).toEqual([])

    const oil = materials.find(record => record.id === 'material-oil')!
    expect(oil.name).toBe('Oil')
    expect(oil.spreadsheetName).toBe('Oil')
    expect(oil.provenance.evidence.map(entry => entry.source)).toEqual(['gameItems.json', 'Items.xlsx', 'game'])
  })
})

describe('recipe integrity and extraction coverage', () => {
  it('uses valid entity references and item results', () => {
    const recipeIds = new Set(recipes.map(recipe => recipe.id))
    expect(recipeIds.size).toBe(recipes.length)
    for (const recipe of recipes) {
      expect(items.some(item => item.id === recipe.resultId), recipe.id).toBe(true)
      for (const ingredient of recipe.ingredients) {
        expect(getEntityById(ingredient.id), `${recipe.id}: ${ingredient.id}`).toBeDefined()
        expect(ingredient.id.startsWith(`${ingredient.kind}-`)).toBe(true)
        expect(ingredient.quantity).toBeGreaterThan(0)
      }
    }
  })

  it('keeps representative material and repeated-item recipes', () => {
    expect(recipes.find(recipe => recipe.id === 'recipe-001-02-01')).toMatchObject({
      resultId: 'item-gun',
      ingredients: [
        { id: 'material-iron', kind: 'material', quantity: 1 },
        { id: 'material-gunpowder', kind: 'material', quantity: 1 },
      ],
    })
    expect(getRecipesForResult('item-3wayshotgun').some(recipe =>
      recipe.ingredients.length === 1 && recipe.ingredients[0].id === 'item-5wayshotgun' && recipe.ingredients[0].quantity === 2)).toBe(true)
  })

  it('accounts reproducibly for every resolved and ambiguous paragraph', () => {
    expect(recipeExtraction.rows).toHaveLength(469)
    expect(recipeExtraction.rows.filter(row => row.status === 'resolved')).toHaveLength(446)
    expect(recipeExtraction.rows.filter(row => row.status === 'ambiguous')).toHaveLength(23)
    const linked = recipeExtraction.rows.filter(row => row.recipeId !== null)
    expect(linked).toHaveLength(398)
    for (const row of linked) expect(getRecipeById(row.recipeId!), row.locator).toBeDefined()
    // The other 48 resolved rows say why the game has no such recipe.
    const unlinked = recipeExtraction.rows.filter(row => row.status === 'resolved' && row.recipeId === null)
    expect(unlinked).toHaveLength(48)
    expect(unlinked.filter(row => row.notes[0].startsWith('Not possible'))).toHaveLength(20)
    expect(recipeExtraction.rows.find(row => row.locator === 'item-10|2|Beam Gun Gun')).toMatchObject({
      status: 'ambiguous',
      recipeId: null,
    })
  })

  it('independently decodes RTF boundaries and pins the evidence checksum', () => {
    const source = readFileSync(rtfPath)
    const checksum = createHash('sha256').update(source).digest('hex')
    expect(checksum).toBe(recipeExtraction.sourceSha256)
    expect(checksum).toBe('237e7d26fc5d414e358c8e71177013cdf38ce29c86e49978d261bf0f2ad478b6')

    const sourceLocators = independentlyExtractLocators(source)
    const manifestLocators = recipeExtraction.rows.map(row => row.locator)
    expect(sourceLocators).toHaveLength(recipeExtraction.rows.length)
    expect(manifestLocators).toEqual(sourceLocators)
    expect(new Set(manifestLocators).size).toBe(manifestLocators.length)
  })
})

// Values from the recipe table and mixing code in the US Dreamcast program.
describe('mixing odds', () => {
  const byName = (name: string) => items.find(item => item.name === name)!

  it('has every ingredient pair in the game once', () => {
    expect(recipes).toHaveLength(646)
    const pairs = recipes.map(recipe => recipe.ingredients.flatMap(({ id, quantity }) => Array(quantity).fill(id)).sort())
    expect(pairs.every(pair => pair.length === 2)).toBe(true)
    expect(new Set(pairs.map(pair => pair.join('+'))).size).toBe(646)
    expect([...new Set(recipes.map(recipe => recipe.success))].sort()).toEqual([70, 85, 90])
  })

  it('splits each recipe into outcomes that add up to 100%', () => {
    for (const recipe of recipes) {
      const outcomes = mixOutcomes(recipe)
      expect(outcomes.reduce((sum, outcome) => sum + outcome.percent, 0)).toBe(100)
      expect(outcomes.every(outcome => outcome.label), recipe.id).toBe(true)
    }
    expect(mixOutcomes(getRecipeById('recipe-001-02-01')!)).toEqual([
      { kind: 'result', percent: 25, label: 'Gun' },
      { kind: 'surprise', percent: 60, label: '2 random Shooting items' },
      { kind: 'fail', percent: 15, label: 'Coupon' },
    ])
  })

  it('explains results that players found without a matching recipe', () => {
    // Player notes: "Spear + Iron Pipe (sometimes, not always though)" for Big Racket and Frozen Tuna.
    for (const name of ['Big Racket', 'Frozen Tuna']) {
      expect(surpriseSources(byName(name).id).some(recipe => {
        const ids = recipe.ingredients.map(({ id }) => id)
        return ids.includes('item-spear') && ids.includes('item-ironpipe')
      }), name).toBe(true)
    }
    expect(specialCardResults('Shooting').map(item => item.name)).toEqual(['Powerful Buster', 'Arm Gun', 'Medusa'])
    expect(cardMethods(byName('Bamboo Shoot')).map(method => method.card)).toEqual(['Special Card'])
    expect(items.filter(item => !hasAnySource(item)).map(item => item.name)).toEqual(["Emperor's Crown", 'Light Stone'])
  })
})
