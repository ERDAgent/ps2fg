import type { RouteLocationNormalized } from 'vue-router'
import { getRecipesForResult, items, recipes } from '@/data'
import type { ItemRecord } from '@/data/types'
import { sections } from '@/data/content'
import type { SectionId } from '@/data/content'
import { bosses, characters, enemies, levels } from '@/data/world'
import { entityFromSlug } from '@/utils/entities'
import { bossFromSlug, enemyFromSlug } from '@/utils/foes'
import { fighterFromSlug } from '@/utils/fighters'
import { guideMeta } from '@/utils/guides'
import { levelFromSlug } from '@/utils/levels'

/** The site's official address, whichever host is serving the page. */
export const SITE_URL = 'https://ps2fg.com'
const GAME = 'Power Stone 2'

const sectionMeta: Record<SectionId, PageMeta> = {
  home: { title: `${GAME} Guide: Characters, Items, Recipes & Unlocks – PS2FG`, description: `A free fan guide to ${GAME}, with every fighter, level, boss, item, recipe and unlock, checked against the Dreamcast game.` },
  'about-the-game': { title: `What Is ${GAME}? The Four-Player Arena Fighter Explained`, description: `${GAME} puts up to four fighters in a moving 3D stage full of weapons. See what makes it different, and how a match goes.` },
  'how-to-play': { title: `How to Play ${GAME}: Systems, Modes & Online`, description: `Get started with ${GAME} on Dreamcast, arcade, PSP or PC. Pick a mode, then play on the couch or online.` },
  items: { title: `${GAME} Items: All ${items.length} Weapons, Food & Gear`, description: `Every item in ${GAME} with its picture, effect, level and price, plus material cards, essence cards and shop goods.` },
  recipes: { title: `${GAME} Recipes: Every Item Mix & Success Rate`, description: `All ${recipes.length} item recipes in ${GAME}, with the chance each mix works, from the US Dreamcast game.` },
  characters: { title: `${GAME} Characters: All ${characters.length} Fighters & Stats`, description: `Meet every fighter in ${GAME} and compare their attack, toughness, speed and jump, with moves, stories and favorite weapons.` },
  levels: { title: `${GAME} Levels: All ${levels.length} Stages & Tips`, description: `Every level in ${GAME}, part by part, with pictures, clips, survival tips and how to unlock it.` },
  enemies: { title: `${GAME} Bosses & Enemies: How to Beat Them`, description: `How to beat ${[...bosses, ...enemies].map(({ name }) => name).slice(0, 2).join(' and ')} in ${GAME}, and what to know about its ${enemies.length} enemies.` },
  unlocks: { title: `${GAME} Unlocks: Characters, Stages & Items`, description: `How to unlock Pride, Mel, the hidden stages and more in ${GAME} on Dreamcast, arcade, PSP and PC.` },
  history: { title: `${GAME} History: Release Dates, Versions & Credits`, description: `How ${GAME} was made, every release date from the 2000 arcade game on, and who worked on it.` },
  about: { title: `About PS2FG, the ${GAME} Fan Guide`, description: `Who makes this free ${GAME} fan guide, how its facts are checked, and how to send a correction.` },
}

export interface PageMeta {
  readonly title: string
  readonly description: string
  /** What the page is about, for pages about one thing. */
  readonly name?: string
  /** Picture for link previews. */
  readonly image?: string | null
}

type Target = Pick<RouteLocationNormalized, 'params' | 'meta'> & Partial<Pick<RouteLocationNormalized, 'query'>>

/** Browser tab title, search description and link preview for a page. */
export function pageMeta(to: Target): PageMeta {
  const entity = entityFromSlug(to.params.item)
  if (entity) {
    const recipes = entity.id.startsWith('item-') ? getRecipesForResult(entity.id as ItemRecord['id']).length : 0
    const made = recipes ? ` See ${recipes === 1 ? 'the recipe' : `all ${recipes} recipes`} that make it, with success rates.` : ''
    return { name: entity.name, title: `${entity.name} ${recipes ? 'Recipes, ' : ''}Price & Effect – ${GAME}`, description: `${entity.name} in ${GAME}. ${entity.effect ?? ''}${made}`.trim(), image: entity.media }
  }
  const level = levelFromSlug(to.params.level)
  if (level) return { name: level.name, title: `${level.name} Guide: ${level.stageCount > 1 ? 'Stages & Tips' : 'Map & Tips'} – ${GAME}`, description: `${level.name} in ${GAME}. ${level.description}`, image: level.media }
  const foe = enemyFromSlug(to.params.foe) ?? bossFromSlug(to.params.foe)
  if (foe) return { name: foe.name, title: `How to Beat ${foe.name} – ${GAME}`, description: `${foe.name} in ${GAME}. ${foe.description}`, image: foe.media }
  const guide = guideMeta(to.params, to.query)
  if (guide) return { name: guide.name, title: `${guide.name} – ${GAME}`, description: `${GAME}: ${guide.intro}` }
  const fighter = fighterFromSlug(to.params.fighter)
  if (fighter) return { name: fighter.name, title: `${fighter.name}${fighter.moveList.length ? ' Moves, Specials & Favorite Weapons' : ''} – ${GAME}`, description: `${fighter.name} in ${GAME}. ${fighter.tagline} ${fighter.playstyle}`, image: fighter.slides[0]?.src ?? fighter.portrait }
  return sectionMeta[to.meta.section as SectionId] ?? sectionMeta.home
}

/** Addresses that open the same thing as another one. */
const sameAs: Record<string, string> = {
  '/home': '/', '/how-to-play/system': '/how-to-play/system/dreamcast', '/how-to-play/mode': '/how-to-play/mode/original',
  '/how-to-play/venue': '/how-to-play/venue/local', '/unlocks/dreamcast': '/unlocks',
}
export const canonicalPath = (path: string) => sameAs[path] ?? path
/** The one address search engines should list for a page. */
export const canonicalUrl = ({ path }: { path: string }) => SITE_URL + canonicalPath(path)

/** Home, the section, then the page itself. */
export function breadcrumbs(section: string, name: string, path: string) {
  const label = sections.find(({ id }) => id === section)!.label
  return [{ name: 'Home', path: '/home' }, { name: label, path: `/${section}` }, { name, path }]
}
