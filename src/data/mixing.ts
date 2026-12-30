import { getRecipesForResult, items, mixPools, recipes } from '.'
import type { ItemRecord, RecipeRecord, SurpriseResult } from './types'

/**
 * How Mel's mixing works in the US Dreamcast game:
 * 1. The mix succeeds or fails. A failed mix gives a Coupon.
 * 2. Some recipes then roll for a surprise, which replaces the normal result.
 * Essence cards other than Affection, Copy, and Retry skip both rolls.
 */
export interface MixOutcome {
  readonly kind: 'result' | 'surprise' | 'fail'
  readonly percent: number
  readonly label: string
}

const swapCounts = { swapOne: 1, swapTwo: 2, swapThree: 3 } as const
const copyCounts = { double: 2, triple: 3 } as const
const itemById = new Map(items.map(item => [item.id, item]))

function surpriseLabel(results: readonly SurpriseResult[], item: ItemRecord) {
  const swaps = results.flatMap(result => result in swapCounts ? [swapCounts[result as keyof typeof swapCounts]] : [])
  const labels: string[] = []
  if (swaps.length > 1) labels.push(`${swaps[0]}–${swaps[swaps.length - 1]} random ${item.category} items`)
  else if (swaps.length) labels.push(swaps[0] === 1 ? `Random ${item.category} item` : `${swaps[0]} random ${item.category} items`)
  if (results.includes('food')) labels.push('Random Food item')
  if (results.includes('clothing')) labels.push('Random Clothing item')
  for (const [result, count] of Object.entries(copyCounts)) {
    if (results.includes(result as SurpriseResult)) labels.push(`${item.name} ×${count}`)
  }
  return labels.join(' or ')
}

export function mixOutcomes(recipe: RecipeRecord): MixOutcome[] {
  const item = itemById.get(recipe.resultId)!
  const surprise = recipe.surprise ? Math.round(recipe.success * recipe.surprise.chance / 100) : 0
  const outcomes: MixOutcome[] = [{ kind: 'result', percent: recipe.success - surprise, label: item.name }]
  if (recipe.surprise) outcomes.push({ kind: 'surprise', percent: surprise, label: surpriseLabel(recipe.surprise.results, item) })
  outcomes.push({ kind: 'fail', percent: 100 - recipe.success, label: 'Coupon' })
  return outcomes
}

/** Everything a recipe's surprise roll can give, apart from more of the normal result. */
function surpriseItems(recipe: RecipeRecord): Set<ItemRecord['id']> {
  const target = itemById.get(recipe.resultId)!
  const found = new Set<ItemRecord['id']>()
  for (const result of recipe.surprise?.results ?? []) {
    if (result === 'double' || result === 'triple') continue
    for (const id of mixPools[result]) {
      const sameGroup = !(result in swapCounts) || itemById.get(id)!.category === target.category
      if (id !== target.id && sameGroup) found.add(id)
    }
  }
  return found
}

/** Recipes that aim for another item but can turn into this one. */
export const surpriseSources = (id: ItemRecord['id']) => recipes.filter(recipe => surpriseItems(recipe).has(id))

/** Special Card gives one of these: the highest-level items in a category, up to level 6. */
export function specialCardResults(category: string) {
  const candidates = items.filter(item => item.category === category && item.level <= 6)
  const best = Math.max(...candidates.map(item => item.level))
  return candidates.filter(item => item.level === best)
}

export interface CardMethod {
  readonly card: string
  readonly instruction: string
}

export function cardMethods(item: ItemRecord): CardMethod[] {
  const methods: CardMethod[] = []
  const add = (card: string, instruction: string, results?: number) => {
    methods.push({ card, instruction: results && results > 1 ? `${instruction} This is one of ${results} possible items.` : instruction })
  }
  const special = specialCardResults(item.category)
  if (special.includes(item)) add('Special Card', `Put any ${item.category} item in first.`, special.length)
  if (mixPools.surpriseCard.includes(item.id)) {
    add('Surprise Card', `Put any level ${item.level} item in first.`, mixPools.surpriseCard.filter(id => itemById.get(id)!.level === item.level).length)
  }
  if (mixPools.dressUpCard.includes(item.id)) add('Dress-Up Card', 'Use any two ingredients.', mixPools.dressUpCard.length)
  if (mixPools.foodCard.includes(item.id)) add('Food Card', 'Use any two ingredients.', mixPools.foodCard.length)
  if (item.level <= 3) {
    add('Profit Card', `Use a recipe that makes a level ${item.level} item, or any item of level 4 or higher, from a category other than ${item.category}. You get three random items.`)
  }
  return methods
}

export const hasAnySource = (item: ItemRecord) =>
  getRecipesForResult(item.id).length > 0 || surpriseSources(item.id).length > 0 || cardMethods(item).length > 0
