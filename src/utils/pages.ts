import { sections } from '@/data/content'
import { modeGuides, platformGuides, playGuides } from '@/data/gettingStarted'
import { unlockGuides } from '@/data/unlocks'
import { bosses, characters, enemies, levels } from '@/data/world'
import { entityFromSlug, entityPath, entitySlugs } from '@/utils/entities'
import { fighterPath } from '@/utils/fighters'
import { foePath } from '@/utils/foes'
import { modePath, systemPath, unlockPath, venuePath } from '@/utils/guides'
import { levelPath } from '@/utils/levels'
import { canonicalPath } from '@/utils/pageMeta'

const entityIds = entitySlugs.map(slug => entityFromSlug(slug)!.id)

/** Every address that gets its own HTML file. One file can't answer two `?system=` versions, so those share. */
export const pagePaths: readonly string[] = [
  ...sections.map(({ id }) => `/${id}`),
  '/how-to-play/system', '/how-to-play/mode', '/how-to-play/venue',
  ...platformGuides.map(({ id }) => systemPath(id)),
  ...modeGuides.map(modePath).filter(path => !path.includes('?')),
  ...playGuides.map(({ id }) => venuePath(id)),
  ...characters.map(({ id }) => fighterPath(id)),
  ...levels.map(({ id }) => levelPath(id)),
  ...[...enemies, ...bosses].map(({ id }) => foePath(id)),
  ...unlockGuides.flatMap(({ platform, categories }) => categories.map(({ id }) => unlockPath(platform, id))),
  ...entityIds.map(entityPath),
]

/** Pages with only a line or two on them. People can open them, but they aren't worth offering to search engines. */
const thin = new Set([
  ...entityIds.filter(id => id.startsWith('goods-')).map(entityPath),
  ...unlockGuides.flatMap(({ platform, categories }) => categories
    .filter(({ rewards, steps }) => !rewards && steps.length < 2)
    .map(({ id }) => unlockPath(platform, id))),
])

/** What the sitemap lists: official addresses only. */
export const sitemapPaths = [...new Set(pagePaths.filter(path => !thin.has(path)).map(canonicalPath))]
