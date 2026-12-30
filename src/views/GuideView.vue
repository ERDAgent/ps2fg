<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { useRoute, useRouter } from 'vue-router'
import SectionHeading from '@/components/SectionHeading.vue'
import FighterCompare from '@/components/FighterCompare.vue'
import GameOverview from '@/components/GameOverview.vue'
import HomeReel from '@/components/HomeReel.vue'
import HistoryTimeline from '@/components/HistoryTimeline.vue'
import HorizontalNav from '@/components/HorizontalNav.vue'
import Lightbox from '@/components/Lightbox.vue'
import ItemRecipes from '@/components/ItemRecipes.vue'
import LandingTrail from '@/components/LandingTrail.vue'
import LevelParts from '@/components/LevelParts.vue'
import MediaGalleryDialog from '@/components/MediaGalleryDialog.vue'
import type { LevelPart } from '@/data/world'
import type { GalleryItem } from '@/components/MediaGalleryDialog.vue'
import ItemSpin from '@/components/ItemSpin.vue'
import PageLinks from '@/components/PageLinks.vue'
import RecipeLookup from '@/components/RecipeLookup.vue'
import StartGuidePanel from '@/components/StartGuidePanel.vue'
import UnlockGuide from '@/components/UnlockGuide.vue'
import { bosses, characters, enemies, items, levels, getUnlockGuide } from '@/data/content'
import { getModeGuides, getPlatformGuide, getPlayGuide, platformGuides, playGuides } from '@/data/gettingStarted'
import { essences, getRecipesForResult, goods, materials } from '@/data'
import { aboutLinks, contactEmail, guideMethods } from '@/data/about'
import { designStories, historyEntries, releases, sequelCredits, sequelCreditsSource } from '@/data/history'
import { fighterUnlocks } from '@/data/unlocks'
import { useGuideStore } from '@/stores/guide'
import type { CatalogEntity, CatalogKind } from '@/stores/guide'
import type { EntityId, ItemRecord } from '@/data/types'
import type { LevelStageCount, LevelMode } from '@/data/world'
import { withSoftHyphens } from '@/utils/text'
import { itemTileId, onPlainClick } from '@/utils/dom'
import { useLanding } from '@/utils/landing'
import type { LandingView } from '@/utils/landing'
import type { SectionId } from '@/data/content'
import { entityFromSlug, entityPath } from '@/utils/entities'
import { useOpenEntity } from '@/composables/openEntity'
import { bossFromSlug, enemyFromSlug, foePath } from '@/utils/foes'
import { FIRST_UNLOCK_SECTION, guideLinks, modeFromSlug, modeName, modePath, systemName, systemPath, unlockPath, unlocksName, venueFromSlug, venueName, venuePath } from '@/utils/guides'
import { fighterFromSlug, fighterPath } from '@/utils/fighters'
import { levelFromSlug, levelPath } from '@/utils/levels'

const store = useGuideStore()
const landing = useLanding()
/** Only the page the visitor landed on is showing. The home page brings the introduction with it. */
const focused = computed(() => landing?.focused.value ?? false)
const shows = (section: SectionId) => !focused.value || landing?.section === section || (landing?.section === 'home' && section === 'about-the-game')
/** Inside a section: hides everything but the views named. */
const showsView = (...views: LandingView[]) => !focused.value || views.includes(landing!.view)
/** The page's own subject gets the main heading. */
const fileHeading = (view: LandingView) => landing?.view === view ? 'h1' : 'h3'
const router = useRouter()
const route = useRoute()
// The address decides the fighter, so links, refreshes and the Back button all land on the right one.
watch(() => route.params.fighter, slug => {
  const fighter = fighterFromSlug(slug)
  if (fighter && fighter.id !== store.selectedCharacterId) store.selectCharacter(fighter.id)
}, { immediate: true })
watch(() => route.params.level, slug => {
  const level = levelFromSlug(slug)
  if (level && level.id !== store.selectedLevelId) store.selectLevel(level.id)
}, { immediate: true })
watch(() => route.params.item, slug => {
  const entity = entityFromSlug(slug)
  if (!entity || entity.id === store.selectedEntityId) return
  if (store.filteredEntities.some(({ record }) => record.id === entity.id)) store.selectEntity(entity.id)
  else store.viewEntityInCatalog(entity.id)
}, { immediate: true })
const recipeLookup = ref<InstanceType<typeof RecipeLookup> | null>(null)
function goToItemRecipe(id: ItemRecord['id']) {
  router.push('/recipes#recipe-lookup')
  recipeLookup.value?.selectItem(id)
}
const { selectedCharacter, selectedEntity, filteredEntities, catalogKind, itemCategory, itemLevel, materialRarity, itemQuery, selectedLevel, selectedMove, selectedSpecial, selectedMoveIndex, selectedSpecialIndex, selectedBoss } = storeToRefs(store)
const characteristicLabels = [
  ['attack', 'Attack'],
  ['toughness', 'Toughness'],
  ['speed', 'Speed'],
  ['jump', 'Jump'],
] as const
const FAVORITES_SHOWN = 12
const showAllFavorites = ref(false)
const favoriteWeapons = computed(() => selectedCharacter.value.favorites.flatMap(favorite => {
  const item = items.find(record => record.id === favorite.itemId)
  return item ? [{ item, bonus: favorite.bonus }] : []
}))
const visibleFavorites = computed(() => showAllFavorites.value ? favoriteWeapons.value : favoriteWeapons.value.slice(0, FAVORITES_SHOWN))
const viewItem = useOpenEntity()
/** Fighters who do extra damage with the item on show. */
const itemFans = computed(() => characters.flatMap(character => {
  const favorite = character.favorites.find(entry => entry.itemId === selectedEntity.value?.record.id)
  return favorite ? [{ character, bonus: favorite.bonus }] : []
}))
function viewFighter(id: (typeof characters)[number]['id']) {
  store.selectCharacter(id)
  router.push(fighterPath(id))
}
const categories = computed(() => ['All Functions', ...new Set(items.map(item => item.category))])
const itemLevels = computed(() => ['All Levels' as const, ...[...new Set(items.map(item => item.level))].sort((a, b) => a - b)])
const materialRarities = computed(() => ['All Rarities' as const, ...new Set(materials.map(m => m.rarity).filter((r): r is string => r !== null))])
const catalogTabs = [
  { kind: 'all', label: 'All' },
  { kind: 'item', label: 'Items' },
  { kind: 'material', label: 'Materials' },
  { kind: 'essence', label: 'Essences' },
  { kind: 'goods', label: 'Shop Goods' },
] as const
const catalogSize = items.length + materials.length + essences.length + goods.length
const tabElements = ref<HTMLButtonElement[]>([])
const itemSearchInput = ref<HTMLInputElement | null>(null)
function clearItemQuery() {
  store.setItemQuery('')
  nextTick(() => itemSearchInput.value?.focus())
}

function isPspExclusive(character: { availability: readonly string[] }) {
  return !character.availability.includes('dreamcast') && !character.availability.includes('Arcade')
}
const kindLabels = { item: 'Item', material: 'Material', essence: 'Essence', goods: 'Shop Goods' } as const
function entityNumberLabel(entity: CatalogEntity) { return `${kindLabels[entity.kind]} ${Number(entity.record.number)}` }
function entityContext(entity: CatalogEntity) {
  if (entity.kind === 'item') return entity.record.category
  if (entity.kind === 'essence') return 'Card essence'
  return entity.record.type
}
const gold = (price: number | null) => price === null ? 'Not for sale' : `${price.toLocaleString('en-US')} G`
function entityFacts({ kind, record }: CatalogEntity): [string, string][] {
  const facts: [string, string][] = []
  if (kind === 'item') {
    facts.push(['Function', record.function], ['Item level', String(record.level)])
    if (record.healing !== null) facts.push(['Restores', `${record.healing}% of full health`])
  }
  if (kind === 'material') facts.push(['Material type', record.type], ['Rarity', record.rarity ?? 'Unknown'])
  if (kind === 'essence') facts.push(['Type', 'Essence card'])
  if (kind === 'goods') facts.push(['Type', record.type])
  facts.push(['Buy price', gold(record.buyPrice)], ['Sell price', gold(record.sellPrice)])
  if (record.aliases?.length) facts.push(['Also called', record.aliases.join(', ')])
  return facts
}
function activateCatalogTab(kind: CatalogKind, index: number) {
  store.setCatalogKind(kind)
  nextTick(() => tabElements.value[index]?.focus())
}
function onTabKeydown(event: KeyboardEvent, index: number) {
  let next = index
  if (event.key === 'ArrowRight') next = (index + 1) % catalogTabs.length
  else if (event.key === 'ArrowLeft') next = (index - 1 + catalogTabs.length) % catalogTabs.length
  else if (event.key === 'Home') next = 0
  else if (event.key === 'End') next = catalogTabs.length - 1
  else return
  event.preventDefault()
  activateCatalogTab(catalogTabs[next].kind, next)
}

const overviewStats = [
  ['2–4', 'players in battle', '/how-to-play'],
  [characters.filter(character => !isPspExclusive(character)).length, 'fighters to use', '/characters'],
  [items.length, 'items to find', '/items'],
  [levels.length, 'levels to play', '/levels'],
] as const

/** For the recipes page: every item that can be mixed. */
const recipeLinks = items.flatMap(({ id, name }) => {
  const count = getRecipesForResult(id).length
  return count ? [{ name, path: entityPath(id), note: String(count) }] : []
})

/** The catalog opens on items, so the items page links to the rest. */
const otherCatalogLinks = [...materials, ...essences, ...goods].map(({ id, name }) => ({ name, path: entityPath(id) }))

// The PSP version's PlayStation Store page is gone, so it links to Wikipedia like the older systems.
const availableOn = [
  { label: 'Arcade', date: 'April, 2000', href: 'https://en.wikipedia.org/wiki/Sega_NAOMI', site: 'Wikipedia' },
  { label: 'Dreamcast', date: 'August 23rd, 2000', href: 'https://en.wikipedia.org/wiki/Dreamcast', site: 'Wikipedia' },
  { label: 'PSP', date: 'October 31st, 2006', href: 'https://en.wikipedia.org/wiki/PlayStation_Portable', site: 'Wikipedia' },
  { label: 'PC', date: 'May 16th, 2025', href: 'https://us-store.captown.capcom.com/products/1277085-us', site: 'Capcom store' },
  { label: 'Recompiled', date: 'December 13th, 2026', href: 'https://gitlab.com/rolandhazoto/E-R', site: 'Energy Rocks on GitLab' },
] as const

const unlockPlatforms = [
  { id: 'dreamcast', label: 'Dreamcast', image: '/media/consoles/dc-console-small-withshadow-compressed.png' },
  { id: 'arcade', label: 'Arcade', image: '/media/consoles/arcade-cabinet-small-withshadow-compressed.png' },
  { id: 'psp', label: 'PSP', image: '/media/consoles/psp-console-small-withshadow-compressed.png' },
  { id: 'pc', label: 'PC', image: '/media/consoles/pc-small-withshadow-compressed.png' },
] as const

const characterSlides = computed(() => selectedCharacter.value.slides)

const selectedPlatform = ref<string>(platformGuides[0].id)
const availableModes = computed(() => getModeGuides(selectedPlatform.value))
const selectedMode = ref<string>(availableModes.value[0].id)
const selectedOnline = ref<string>(playGuides[0].id)
const activePlatformGuide = computed(() => getPlatformGuide(selectedPlatform.value)!)
const activeModeGuide = computed(() => availableModes.value.find(mode => mode.id === selectedMode.value) ?? availableModes.value[0])
const activePlayGuide = computed(() => getPlayGuide(selectedOnline.value)!)
const selectedUnlockPlatform = ref<typeof unlockPlatforms[number]['id']>(unlockPlatforms[0].id)
const activeUnlockGuide = computed(() => getUnlockGuide(selectedUnlockPlatform.value)!)
const selectedUnlockSection = ref(FIRST_UNLOCK_SECTION)

/** Each system has its own modes, so a new one starts on its first. */
function showSystem(id: string) {
  if (id === selectedPlatform.value) return
  selectedPlatform.value = id
  selectedMode.value = availableModes.value[0].id
}
watch(() => [route.params.system, route.params.mode, route.query.system, route.params.venue], ([system, modeSlug, modeSystem, venueSlug]) => {
  if (system) showSystem(system as string)
  const mode = modeSlug && modeFromSlug(modeSlug, modeSystem)
  if (mode) {
    showSystem(mode.platform)
    selectedMode.value = mode.id
  }
  const venue = venueSlug && venueFromSlug(venueSlug)
  if (venue) selectedOnline.value = venue.id
}, { immediate: true })
watch(() => [route.params.unlockSystem, route.params.unlockSection], ([system, section]) => {
  if (!system) return
  selectedUnlockPlatform.value = system as typeof selectedUnlockPlatform.value
  selectedUnlockSection.value = (section as string) || FIRST_UNLOCK_SECTION
}, { immediate: true })

/** For choices made in place: the address follows, and `stay` tells the router not to scroll. */
function pushInPlace(path: string) {
  if (route.fullPath === path) return
  const { path: to, query } = router.resolve(path)
  router.push({ path: to, query, state: { stay: true } })
}
function chooseSystem(id: string) {
  showSystem(id)
  pushInPlace(systemPath(id))
}
function chooseMode(id: string) {
  selectedMode.value = id
  pushInPlace(modePath(activeModeGuide.value))
}
function chooseVenue(id: string) {
  selectedOnline.value = id
  pushInPlace(venuePath(id))
}
function chooseUnlocks(platform: string, section: string) {
  selectedUnlockPlatform.value = platform as typeof selectedUnlockPlatform.value
  selectedUnlockSection.value = section
  pushInPlace(unlockPath(platform, section))
}

const characterSlideIndex = ref(0)
/** Which spin the portrait shows; -1 is the character art. */
const portraitView = ref(0)
const portraitSpin = computed(() => selectedCharacter.value.spins?.[portraitView.value] ?? null)
watch(selectedCharacter, () => { characterSlideIndex.value = 0; portraitView.value = 0; showAllFavorites.value = false })
function nextCharacterSlide() { characterSlideIndex.value = (characterSlideIndex.value + 1) % characterSlides.value.length }
function previousCharacterSlide() { characterSlideIndex.value = (characterSlideIndex.value - 1 + characterSlides.value.length) % characterSlides.value.length }

const levelPictureItems = computed<GalleryItem[]>(() => selectedLevel.value.parts.map((part, index) => ({ kind: 'image', src: part.picture, label: part.name, stage: index + 1 })))
const levelVideoItems = computed<GalleryItem[]>(() => selectedLevel.value.parts.flatMap((part, index) => part.clips.map(clip => ({ kind: 'video' as const, src: clip.video, poster: clip.poster, label: clip.name, stage: index + 1 }))))
const selectedEnemyId = ref(enemies[0].id)
const selectedEnemy = computed(() => enemies.find(enemy => enemy.id === selectedEnemyId.value) ?? enemies[0])
const selectedEnemyLevel = computed(() => levels.find(level => level.id === selectedEnemy.value.levelId))
const fightPictures = (parts: readonly LevelPart[]): GalleryItem[] => parts.map(part => ({ kind: 'image', src: part.picture, label: part.name }))
const fightVideos = (parts: readonly LevelPart[]): GalleryItem[] => parts.flatMap(part => part.clips.map(clip => ({ kind: 'video' as const, src: clip.video, poster: clip.poster, label: clip.name })))
type GalleryKind = 'pictures' | 'video'
type GalleryOwner = 'level' | 'boss' | 'enemy'
const openGallery = ref<{ owner: GalleryOwner; kind: GalleryKind; index: number } | null>(null)
const galleryItems = computed(() => {
  if (!openGallery.value) return []
  const { owner, kind } = openGallery.value
  if (owner === 'level') return kind === 'pictures' ? levelPictureItems.value : levelVideoItems.value
  const { fight } = galleryOwners[owner].value
  return kind === 'pictures' ? fightPictures(fight) : fightVideos(fight)
})
const galleryOwners = { level: selectedLevel, boss: selectedBoss, enemy: selectedEnemy }
const galleryTitle = computed(() => (openGallery.value ? galleryOwners[openGallery.value.owner].value.name : ''))
watch([selectedLevel, selectedBoss, selectedEnemy], () => { openGallery.value = null })
function openMediaGallery(owner: GalleryOwner, kind: GalleryKind, index: number) { openGallery.value = { owner, kind, index } }
function closeMediaGallery() { openGallery.value = null }
function nextGalleryItem() { if (openGallery.value) openGallery.value = { ...openGallery.value, index: (openGallery.value.index + 1) % galleryItems.value.length } }
function previousGalleryItem() { if (openGallery.value) openGallery.value = { ...openGallery.value, index: (openGallery.value.index - 1 + galleryItems.value.length) % galleryItems.value.length } }

const levelStageOptions: LevelStageCount[] = [1, 2, 3, 4]
const activeLevelStages = ref<Set<LevelStageCount>>(new Set())
function toggleLevelStageFilter(stage: LevelStageCount) {
  const next = new Set(activeLevelStages.value)
  if (next.has(stage)) next.delete(stage)
  else next.add(stage)
  activeLevelStages.value = next
}
const levelModeOptions: LevelMode[] = ['PVP', 'PVE']
const activeLevelModes = ref<Set<LevelMode>>(new Set())
function toggleLevelModeFilter(mode: LevelMode) {
  const next = new Set(activeLevelModes.value)
  if (next.has(mode)) next.delete(mode)
  else next.add(mode)
  activeLevelModes.value = next
}
const filteredLevels = computed(() => levels
  .filter(level => activeLevelStages.value.size === 0 || activeLevelStages.value.has(level.stageCount))
  .filter(level => activeLevelModes.value.size === 0 || level.modes.some(mode => activeLevelModes.value.has(mode))))

const desertArea = levels.find(level => level.name === 'Desert Area')!
const levelFile = ref<HTMLElement | null>(null)
const levelStageFilter = ref<HTMLElement | null>(null)
function selectLevelAndScroll(id: (typeof levels)[number]['id']) {
  store.selectLevel(id)
  router.push(levelPath(id))
  nextTick(() => levelFile.value?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
}
function scrollToLevelPart(index: number) {
  document.getElementById(`level-part-${index + 1}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}
function scrollToLevelSelect() {
  levelStageFilter.value?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}
function stepLevel(step: number) {
  const index = levels.findIndex(level => level.id === selectedLevel.value.id)
  const { id } = levels[(index + step + levels.length) % levels.length]
  store.selectLevel(id)
  router.replace(levelPath(id))
}

/** `stay` tells the router not to scroll: the catalog is already in view. */
function selectEntity(id: EntityId) {
  store.selectEntity(id)
  router.push({ path: entityPath(id), state: { stay: true } })
}
function stepEntity(step: number) {
  const list = filteredEntities.value
  if (!list.length) return
  const index = list.findIndex(entity => entity.record.id === selectedEntity.value?.record.id)
  const { id } = list[(index + step + list.length) % list.length].record
  store.selectEntity(id)
  router.replace({ path: entityPath(id), state: { stay: true } })
}
// Filtering can move the selection to another item, and an item's address has to follow.
watch([catalogKind, itemCategory, itemLevel, materialRarity, itemQuery], () => {
  const id = selectedEntity.value?.record.id
  if (route.name === 'item' && id && route.path !== entityPath(id)) router.replace({ path: entityPath(id), state: { stay: true } })
})

const itemList = ref<HTMLElement | null>(null)
/** Brings the chosen item into view in the list, without moving the page. */
function revealItemTile() {
  const list = itemList.value
  const tile = selectedEntity.value && document.getElementById(itemTileId(selectedEntity.value.record.id))
  if (!list || !tile) return
  const listBox = list.getBoundingClientRect()
  const tileBox = tile.getBoundingClientRect()
  if (tileBox.top < listBox.top || tileBox.bottom > listBox.bottom) list.scrollTop += tileBox.top - listBox.top
}
onMounted(revealItemTile)
watch(() => selectedEntity.value?.record.id, revealItemTile, { flush: 'post' })

const characterSelect = ref<HTMLElement | null>(null)
function scrollToCompare() {
  document.getElementById('compare-fighters')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}
function scrollToCharacterSelect() {
  characterSelect.value?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}
/** The arrows replace the address, so Back leaves the fighters instead of stepping through them. */
function stepCharacter(step: number) {
  const index = characters.findIndex(character => character.id === selectedCharacter.value.id)
  const { id } = characters[(index + step + characters.length) % characters.length]
  store.selectCharacter(id)
  router.replace(fighterPath(id))
}
const fighterUnlock = computed(() => fighterUnlocks[selectedCharacter.value.id])
async function viewUnlockGuide(platform: typeof selectedUnlockPlatform.value) {
  // Already at this address: the router doesn't scroll, so do it here.
  if (await router.push(unlockPath(platform))) document.getElementById('unlocks')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

watch(() => route.params.foe, slug => {
  const boss = bossFromSlug(slug)
  if (boss) store.selectBoss(boss.id)
  const enemy = enemyFromSlug(slug)
  if (enemy) selectedEnemyId.value = enemy.id
}, { immediate: true })
const bossFile = ref<HTMLElement | null>(null)
const selectedBossLevel = computed(() => levels.find(level => level.id === selectedBoss.value.levelId))
function selectBossAndScroll(id: (typeof bosses)[number]['id']) {
  store.selectBoss(id)
  router.push(foePath(id))
  nextTick(() => bossFile.value?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
}
function stepBoss(step: number) {
  const index = bosses.findIndex(boss => boss.id === selectedBoss.value.id)
  const { id } = bosses[(index + step + bosses.length) % bosses.length]
  store.selectBoss(id)
  router.replace(foePath(id))
}

const enemyFile = ref<HTMLElement | null>(null)
function selectEnemyAndScroll(id: (typeof enemies)[number]['id']) {
  selectedEnemyId.value = id
  router.push(foePath(id))
  nextTick(() => enemyFile.value?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
}
function stepEnemy(step: number) {
  const index = enemies.findIndex(enemy => enemy.id === selectedEnemy.value.id)
  const { id } = enemies[(index + step + enemies.length) % enemies.length]
  selectedEnemyId.value = id
  router.replace(foePath(id))
}

const stoneColors = ['blue', 'cyan', 'green', 'orange', 'purple', 'red', 'yellow']
const dividerStone = `/media/menus/stone-${stoneColors[Math.floor(Math.random() * stoneColors.length)]}.png`
</script>

<template>
  <div class="guide">
    <section v-if="shows('home')" id="home" class="hero routed-section" aria-labelledby="home-title">
      <div class="hero__orbits" aria-hidden="true"><i /><i /><i /></div>
      <div class="hero__topline">
        <p class="hero__kicker">Unofficial Field Guide For The Game</p>
        <a class="hero__official" href="https://www.capcom-games.com/cfc2/en-us/title/power-stone2" target="_blank" rel="noopener">Go to Official Site <span aria-hidden="true">↗</span></a>
      </div>
      <div class="hero__body">
        <div class="hero__content">
          <img class="hero__logo" src="/media/logos/ps2fg-logo.svg" alt="PS2FG: the unofficial Power Stone 2 Field Guide" width="1168" height="622" />
          <component :is="!landing || landing.section === 'home' ? 'h1' : 'h2'" id="home-title" class="sr-only">Power Stone 2 Field Guide</component>
          <p class="hero__lede">Power Stone 2 is a multiplayer fighting game developed and published by <a href="https://www.capcom.com/" target="_blank">Capcom</a>, and one of the greatest fighting games ever made.</p>
          <p class="hero__availability">Available on</p>
          <dl class="hero__meta">
            <div v-for="release in availableOn" :key="release.label">
              <dt><a :href="release.href" target="_blank" rel="noopener">{{ release.label }}<span aria-hidden="true"> ↗</span><span class="sr-only"> ({{ release.site }}, opens in a new tab)</span></a></dt>
              <dd>{{ release.date }}</dd>
            </div>
          </dl>
          <div class="hero__actions">
              <RouterLink class="button button--primary" to="/how-to-play">Play Online</RouterLink>
              <RouterLink class="button button--ghost" to="/characters">Meet the Characters</RouterLink>
              <RouterLink class="button button--ghost" to="/items">Explore Items</RouterLink>
          </div>
        </div>
        <HomeReel />
      </div>
      <a class="hero__scroll" href="#about-the-game">About the Game <span aria-hidden="true">↓</span></a>
    </section>

    <section v-if="shows('about-the-game')" id="about-the-game" class="content-section routed-section content-section--about-the-game" aria-labelledby="about-the-game-title">
      <SectionHeading title-id="about-the-game-title" kicker="01 / About the game" title="The Sleeper Hit You Probably Missed" intro="An arcade fighter that is easy to learn, hard to master, and incredibly deep. Use attacks, items, and the environment to battle with up to four players. A gem from a bygone era." />
      <GameOverview :stats="overviewStats" />
    </section>

    <div v-if="!focused" class="section-divider" aria-hidden="true"><img class="section-divider__mark" :src="dividerStone" alt="" /></div>

    <section v-if="shows('how-to-play')" id="how-to-play" class="content-section routed-section content-section--how-to-play" aria-labelledby="how-to-play-title">
        <SectionHeading v-if="showsView('section')" title-id="how-to-play-title" style="margin-bottom: 2rem;" kicker="02 / How To Play" title="Getting Started" intro="We'll walk you through everything you'll need to get started. Select a platform, find the mode that's right for you, and play with friends on the couch or online." />

      <div v-if="showsView('section', 'play-system')" id="select-system" class="subsection" style="margin-top: 0;">
        <h3 class="subsection__title">1) Select a Platform</h3>
        <HorizontalNav :items="platformGuides" :model-value="selectedPlatform" @update:model-value="chooseSystem" nav-label="Select a platform" />
        <StartGuidePanel :guide="activePlatformGuide" :page-title="landing?.view === 'play-system' ? systemName(activePlatformGuide) : undefined" />
      </div>

      <div v-if="showsView('section', 'play-mode')" id="select-mode" class="subsection">
        <h3 class="subsection__title">2) Select a Mode</h3>
        <HorizontalNav :items="availableModes" :model-value="selectedMode" @update:model-value="chooseMode" nav-label="Select a mode" hide-labels />
        <StartGuidePanel :guide="activeModeGuide" :page-title="landing?.view === 'play-mode' ? modeName(activeModeGuide) : undefined" />
      </div>

      <div v-if="showsView('section', 'play-venue')" id="select-venue" class="subsection">
        <h3 class="subsection__title">3) Play Locally or Online</h3>
        <HorizontalNav :items="playGuides" :model-value="selectedOnline" @update:model-value="chooseVenue" nav-label="Play online" />
        <StartGuidePanel :guide="activePlayGuide" :page-title="landing?.view === 'play-venue' ? venueName(activePlayGuide) : undefined" />
        <aside v-if="selectedOnline === 'flycast-dojo'" class="callout gradient-border"><b>Keep it legitimate and current.</b> Supply your own game files, consult each project’s current official documentation, and expect networking screens or requirements to evolve.</aside>
      </div>
      <PageLinks v-if="landing?.section === 'how-to-play'" title="Every Guide" :links="guideLinks['how-to-play']" />
    </section>

    <section v-if="shows('items')" id="items" class="content-section routed-section content-section--items" aria-labelledby="items-title">
      <SectionHeading v-if="showsView('section')" title-id="items-title" kicker="03 / Items" title="Browse Items" intro="Browse every item, material card, essence card, and shop extra in one place. Levels, prices, and effects come from the US Dreamcast game." style="margin-bottom: 1rem;"/>
      <div v-if="showsView('section')" id="catalog-tabs" class="catalog-tabs" role="tablist" aria-label="Catalog entity kind">
        <button v-for="(tab, index) in catalogTabs" :key="tab.kind" :ref="element => { if (element) tabElements[index] = element as HTMLButtonElement }" type="button" role="tab" :aria-selected="catalogKind === tab.kind" :tabindex="catalogKind === tab.kind ? 0 : -1" @click="activateCatalogTab(tab.kind, index)" @keydown="onTabKeydown($event, index)">{{ tab.label }}</button>
      </div>
      <LandingTrail v-if="landing?.view === 'item' && selectedEntity" section="items" :name="selectedEntity.record.name" />
      <div class="catalog-panel">
        <label v-if="showsView('section')" class="item-search" for="item-search">Search {{ catalogTabs.find(tab => tab.kind === catalogKind)?.label.toLowerCase() }}
          <div class="search-field">
            <input id="item-search" ref="itemSearchInput" :value="itemQuery" type="search" :placeholder="`Search ${catalogSize} Items`" @input="store.setItemQuery(($event.target as HTMLInputElement).value)" />
            <button v-if="itemQuery" type="button" class="search-field__clear" aria-label="Clear search" @click="clearItemQuery">×</button>
          </div>
        </label>
        <div v-if="showsView('section') && catalogKind === 'item'" class="filter-bar" aria-label="Filter items by category">
          <button v-for="category in categories" :key="category" type="button" :class="['chip', { 'chip--active': itemCategory === category }]" @click="store.setCategory(category)">{{ category }}</button>
        </div>
        <div v-if="showsView('section') && catalogKind === 'item'" class="filter-bar" aria-label="Filter items by level">
          <button v-for="level in itemLevels" :key="level" type="button" :class="['chip', { 'chip--active': itemLevel === level }]" @click="store.setItemLevel(level)">{{ level === 'All Levels' ? 'All Levels' : `Level ${level}` }}</button>
        </div>
        <div v-if="showsView('section') && catalogKind === 'material'" class="filter-bar" aria-label="Filter materials by rarity">
          <button v-for="rarity in materialRarities" :key="rarity" type="button" :class="['chip', { 'chip--active': materialRarity === rarity }]" @click="store.setMaterialRarity(rarity)">{{ rarity }}</button>
        </div>
        <div :class="['item-browser', { 'item-browser--focused': !showsView('section') }]">
          <div ref="itemList" class="item-browser__list" role="list" :aria-label="`${catalogTabs.find(tab => tab.kind === catalogKind)?.label} catalog`">
            <div v-for="entity in filteredEntities" :id="itemTileId(entity.record.id)" :key="entity.record.id" :class="['item-tile', { 'item-tile--active': selectedEntity?.record.id === entity.record.id }]">
              <a class="item-tile__select" :href="entityPath(entity.record.id)" @click="onPlainClick($event, () => selectEntity(entity.record.id))">
                <img v-if="entity.record.media" :src="entity.record.media" alt="" loading="lazy" />
                <span v-else class="entity-fallback" aria-hidden="true">{{ entity.record.name.slice(0, 2) }}</span>
                <span>
                    <small>{{ entityNumberLabel(entity) }} · {{ entityContext(entity) }}</small>
                    {{ entity.record.name }}
                </span>
              </a>
            </div>
            <p v-if="!filteredEntities.length" class="recipe-empty" role="status">No Items Found</p>
          </div>
          <article v-if="selectedEntity" id="item-detail" class="item-detail" aria-live="polite">
            <div class="detail-nav">
              <button type="button" class="detail-nav__arrow" aria-label="Previous catalog entity" @click="stepEntity(-1)">←</button>
              <div style="display: flex; gap: 1rem;">
                <button v-if="selectedEntity.kind === 'item'" type="button" class="detail-nav__arrow item-detail__recipe-link" :aria-label="`View ${selectedEntity.record.name} in the recipe cookbook`" @click="goToItemRecipe(selectedEntity.record.id)">
                  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" /><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" /></svg>
                </button>
                <button type="button" class="detail-nav__arrow" aria-label="Next catalog entity" @click="stepEntity(1)">→</button>
              </div>
            </div>
            <div class="item-detail__visual">
              <ItemSpin v-if="selectedEntity.kind === 'item' && selectedEntity.record.media" :key="selectedEntity.record.id" :still="selectedEntity.record.media" :spin="selectedEntity.record.spin" :name="selectedEntity.record.name" />
              <img v-else-if="selectedEntity.record.media" :src="selectedEntity.record.media" :alt="`${selectedEntity.record.name} ${selectedEntity.kind} artwork`" /><span v-else class="entity-fallback" aria-hidden="true">{{ selectedEntity.record.name.slice(0, 2) }}</span></div>
            <div class="item-detail__copy"><p class="eyebrow">{{ entityNumberLabel(selectedEntity) }} · {{ entityContext(selectedEntity) }}</p><component :is="fileHeading('item')" class="file-title">{{ withSoftHyphens(selectedEntity.record.name) }}</component>
              <p class="item-detail__effect">{{ selectedEntity.record.effect }}</p>
              <dl class="item-detail__facts"><div v-for="[label, value] in entityFacts(selectedEntity)" :key="label"><dt>{{ label }}</dt><dd>{{ value }}</dd></div></dl>
              <p v-if="selectedEntity.kind === 'item' && selectedEntity.record.mixNote" class="data-note">{{ selectedEntity.record.mixNote }}</p>
            </div>
            <section v-if="itemFans.length" class="item-fans" aria-labelledby="item-fans-title">
              <h4 id="item-fans-title">Favorite of</h4>
              <ul>
                <li v-for="{ character } in itemFans" :key="character.id">
                  <a :href="fighterPath(character.id)" :style="{ '--character-color': character.color }" @click="onPlainClick($event, () => viewFighter(character.id))">
                    <img v-if="character.media" :src="character.media" alt="" />
                    <span>{{ character.name }}</span>
                  </a>
                </li>
              </ul>
              <p>{{ itemFans.length === 1 ? `${itemFans[0].character.name} does` : 'These fighters do' }} {{ itemFans[0].bonus }}% extra damage with it.</p>
            </section>
          </article>
          <div v-else class="item-detail recipe-empty recipe-empty--detail" role="status"><div><h3>No Item Selected</h3><p>Try another name or number</p></div></div>
        </div>
        <ItemRecipes v-if="landing?.view === 'item' && (selectedEntity?.kind === 'item' || selectedEntity?.kind === 'material')" :item="selectedEntity.record" />
      </div>
      <PageLinks v-if="landing?.section === 'items' && landing.view === 'section'" title="Materials, Cards & Shop Goods" :links="otherCatalogLinks" />
    </section>

    <section v-if="shows('recipes')" id="recipes" class="content-section routed-section" aria-labelledby="recipes-title">
      <SectionHeading title-id="recipes-title" kicker="04 / Recipes" title="Items Cookbook" style="margin-bottom: 2rem">
        <template #intro>Look up every recipe for every item, with the odds from the US Dreamcast game. A failed mix gives you a <RouterLink class="term term--coupon" to="/items/coupon">Coupon</RouterLink>. Add an <RouterLink class="term term--affection" to="/items/affection-card">Affection Card</RouterLink> for 30 more points of success, enough to make any recipe here almost certain to work.</template>
      </SectionHeading>
      <RecipeLookup ref="recipeLookup" />
      <PageLinks v-if="landing?.section === 'recipes'" title="Recipes by Item" :links="recipeLinks" />
    </section>

    <section v-if="shows('characters')" id="characters" class="content-section routed-section content-section--characters" aria-labelledby="characters-title">
      <SectionHeading v-if="showsView('section')" title-id="characters-title" kicker="05 / Characters" title="Choose Your Adventurer" intro="The Arcade and Dreamcast versions have 14 characters, Kraken and General Valgas are PSP exclusives. Some characters must be unlocked." style="margin-bottom: 2rem;"/>
      <div v-if="showsView('section')" ref="characterSelect" class="character-select" role="list" aria-label="Playable characters">
        <a v-for="character in characters" :key="character.id" :href="fighterPath(character.id)" :aria-current="selectedCharacter.id === character.id ? 'true' : undefined" :class="['portrait', { 'portrait--active': selectedCharacter.id === character.id }]" :style="{ '--character-color': character.color }" @click="onPlainClick($event, () => viewFighter(character.id))">
          <img v-if="character.media" class="portrait__avatar" :src="character.media" :alt="`${character.name} chip art`" />
          <span v-else class="portrait__avatar" aria-hidden="true">{{ character.name.slice(0, 2).toUpperCase() }}</span>
          <span v-if="isPspExclusive(character)" class="status-tag status-tag--psp">PSP exclusive</span>
          <span class="sr-only">{{ character.name }}</span>
          <span class="portrait__details-bar">{{ character.name }}</span>
        </a>
      </div>
      <LandingTrail v-if="landing?.view === 'fighter'" section="characters" :name="selectedCharacter.name" />
      <article v-if="showsView('fighter')" id="fighter-file" class="fighter-file" aria-live="polite">
        <div class="detail-nav">
          <button type="button" class="detail-nav__arrow" aria-label="Previous character" @click="stepCharacter(-1)">←</button>
          <div style="display: flex; gap: 1rem;">
            <button type="button" class="detail-nav__arrow" aria-label="Back to character select" @click="scrollToCharacterSelect">↑</button>
            <button type="button" class="detail-nav__arrow" aria-label="Next character" @click="stepCharacter(1)">→</button>
          </div>
        </div>
        <div class="fighter-file__hero" :style="{ '--character-color': selectedCharacter.color }">
          <ItemSpin v-if="portraitSpin" :key="portraitSpin.spin" class="fighter-file__spin" :still="portraitSpin.still" :spin="portraitSpin.spin" :name="`${selectedCharacter.name}, ${portraitSpin.label.toLowerCase()},`" :width="portraitSpin.width" :height="480" :style="{ '--spin-width': portraitSpin.width }" />
          <img v-else-if="selectedCharacter.portrait" class="fighter-file__portrait" :src="selectedCharacter.portrait" :alt="`${selectedCharacter.name} full character art`" />
          <span v-else class="fighter-file__initials" aria-hidden="true">{{ selectedCharacter.name.slice(0, 2).toUpperCase() }}</span>
          <div v-if="selectedCharacter.spins" class="fighter-file__views" role="group" aria-label="Portrait">
            <button v-for="(view, index) in selectedCharacter.spins" :key="view.label" type="button" :aria-pressed="portraitView === index" @click="portraitView = index">{{ view.label }}</button>
            <button type="button" :aria-pressed="portraitView === -1" @click="portraitView = -1">Art</button>
          </div>
          <span v-if="isPspExclusive(selectedCharacter)" class="status-tag status-tag--psp">PSP exclusive</span>
          <small v-if="!selectedCharacter.portrait">Replaceable character art</small>
        </div>
        <div class="fighter-file__copy">
            <p class="eyebrow">{{ selectedCharacter.title ?? 'Character' }}</p>
            <component :is="fileHeading('fighter')" class="file-title">{{ selectedCharacter.name }}</component>
            <p class="fighter-file__tagline">{{ selectedCharacter.tagline }}</p>
            <h4>Story</h4>
            <p>{{ selectedCharacter.story }}</p>
            <h4>Playstyle</h4>
            <p>{{ selectedCharacter.playstyle }}</p>
            <h4>Keywords</h4>
            <ul class="attribute-list">
                <li v-for="keyword in selectedCharacter.keywords" :key="keyword">{{ keyword }}</li>
            </ul>
            <template v-if="fighterUnlock">
              <h4>How to Unlock</h4>
              <p class="fighter-file__unlock">{{ fighterUnlock.text }} <button type="button" class="text-link" @click="viewUnlockGuide(fighterUnlock.platform)">See the unlock guide</button></p>
            </template>
        </div>
        <p v-if="!selectedCharacter.characteristics" class="fighter-file__psp-note">{{ selectedCharacter.name }} is only playable in the PSP version. This guide’s stats, moves and clips come from the Dreamcast game, so there are none to show here.</p>
        <div v-else class="fighter-file__details">
          <section class="detail-panel detail-panel--characteristics" aria-labelledby="detail-characteristics-title">
            <!-- <p class="eyebrow">Overview</p> -->
            <h4 id="detail-characteristics-title">Characteristics</h4>
              <dl class="characteristics-list">
                <div v-for="[key, label] in characteristicLabels" :key="key">
                  <dt>{{ label }}</dt>
                  <dd><span class="characteristics-list__value">{{ selectedCharacter.characteristics[key].value }}</span><span :class="['badge', `badge--${selectedCharacter.characteristics[key].level}`]">{{ selectedCharacter.characteristics[key].level }}</span></dd>
                </div>
              </dl>
              <p class="detail-panel__note">From the Dreamcast game’s own numbers. Attack is the damage of a first hit. Speed and jump are compared with Falcon, and toughness is how much damage gets through. <a class="text-link" href="#compare-fighters" @click.prevent="scrollToCompare">Compare all fighters</a></p>
            <div v-if="characterSlides.length" class="character-slideshow">
              <div class="character-slideshow__stage">
                <img v-for="(slide, index) in characterSlides" :key="slide.src" :src="slide.src" :class="['character-slideshow__image', { active: index === characterSlideIndex }]" :alt="`${selectedCharacter.name}, ${slide.label.toLowerCase()}`" loading="lazy" />
                <button class="character-slideshow__arrow character-slideshow__arrow--previous" type="button" aria-label="Previous picture" @click="previousCharacterSlide">←</button>
                <button class="character-slideshow__arrow character-slideshow__arrow--next" type="button" aria-label="Next picture" @click="nextCharacterSlide">→</button>
              </div>
              <p class="character-slideshow__caption" aria-live="polite">{{ characterSlides[characterSlideIndex]?.label }} · {{ characterSlideIndex + 1 }} of {{ characterSlides.length }}</p>
              <p class="character-slideshow__caption character-slideshow__caption--tablet">{{ characterSlides.map(slide => slide.label).join(' · ') }}</p>
            </div>
          </section>

          <section class="detail-panel detail-panel--moves" aria-labelledby="detail-moves-title">
            <!-- <p class="eyebrow">Eyebrow</p> -->
            <h4 id="detail-moves-title">Moves</h4>
            <div class="move-nav" role="list" aria-label="Moves">
              <button v-for="(move, index) in selectedCharacter.moveList" :key="move.name" type="button" role="listitem" :class="['move-nav__item', `move-nav__item--${move.type}`, { 'move-nav__item--active': selectedMoveIndex === index }]" :aria-pressed="selectedMoveIndex === index" @click="store.selectMove(index)">
                <span class="move-nav__type">{{ move.type }}</span><span class="move-nav__name">{{ move.name }}</span><span v-if="move.input" class="move-nav__input">{{ move.input }}</span>
              </button>
            </div>
            <div v-if="selectedMove" class="move-video">
              <p v-if="!selectedMove.video" class="move-video__empty">Clip coming soon</p>
              <video v-else :key="selectedMove.video" class="move-video__player" autoplay muted loop playsinline :poster="selectedMove.poster ?? undefined">
                <source :src="selectedMove.video" type="video/mp4" />
              </video>
              <span class="move-video__label">{{ selectedMove.name }}</span>
            </div>
          </section>

          <section class="detail-panel detail-panel--specials" aria-labelledby="detail-specials-title">
            <!-- <p class="eyebrow">Eyebrow</p> -->
            <h4 id="detail-specials-title">Specials</h4>
            <div class="move-nav move-nav--specials" role="list" aria-label="Special moves">
              <button v-for="(special, index) in selectedCharacter.specials" :key="special.name" type="button" role="listitem" :class="['move-nav__item', 'move-nav__item--special', { 'move-nav__item--active': selectedSpecialIndex === index }]" :aria-pressed="selectedSpecialIndex === index" @click="store.selectSpecial(index)">
                <span class="move-nav__type">{{ special.kind }}</span><span class="move-nav__name">{{ special.name }}</span><span v-if="special.input" class="move-nav__input">{{ special.input }}</span>
              </button>
            </div>
            <div v-if="selectedSpecial" class="move-video">
              <p v-if="!selectedSpecial.video" class="move-video__empty">Clip coming soon</p>
              <video v-else :key="selectedSpecial.video" class="move-video__player" autoplay muted loop playsinline :poster="selectedSpecial.poster ?? undefined">
                <source :src="selectedSpecial.video" type="video/mp4" />
              </video>
              <span class="move-video__label">{{ selectedSpecial.name }}</span>
            </div>
          </section>
        </div>
        <section v-if="favoriteWeapons.length" class="fighter-file__favorites" aria-labelledby="favorite-weapons-title">
          <h4 id="favorite-weapons-title">Favorite Weapons</h4>
          <p>{{ selectedCharacter.name }} does extra damage with {{ favoriteWeapons.length === 1 ? 'this item' : 'these items' }}.</p>
          <ul class="favorite-weapons">
            <li v-for="{ item, bonus } in visibleFavorites" :key="item.id">
              <a :href="entityPath(item.id)" @click="onPlainClick($event, () => viewItem(item.id))">
                <img v-if="item.media" :src="item.media" alt="" loading="lazy" />
                <span>{{ item.name }}</span><b>+{{ bonus }}%</b>
              </a>
            </li>
          </ul>
          <button v-if="favoriteWeapons.length > FAVORITES_SHOWN" type="button" class="text-link" :aria-expanded="showAllFavorites" @click="showAllFavorites = !showAllFavorites">{{ showAllFavorites ? 'Show fewer' : `Show all ${favoriteWeapons.length}` }}</button>
        </section>
      </article>
      <FighterCompare :selected-id="selectedCharacter.id" />
    </section>

    <section v-if="shows('levels')" id="levels" class="content-section routed-section content-section--levels" aria-labelledby="levels-title">
      <SectionHeading v-if="showsView('section')" title-id="levels-title" kicker="06 / Levels" title="Levels & Stages" intro="Levels have 1 to 4 stages. Select a level to learn more about it. Every level but the two boss areas supports up to 4 players. Desert Area is the standard competitive map." style="margin-bottom: 1.25rem">
        <template #intro>Levels have 1 to 4 stages. Select a level to learn more about it. Every level but the two boss areas supports up to 4 players. <button type="button" class="text-link" @click="selectLevelAndScroll(desertArea.id)">Desert Area</button> is the standard competitive map.</template>
      </SectionHeading>
      <div v-if="showsView('section')" ref="levelStageFilter" class="level-filters">
        <div class="level-filter-group" role="group" aria-label="Filter levels by stage count">
          <button v-for="stage in levelStageOptions" :key="stage" type="button" :aria-pressed="activeLevelStages.has(stage)" :class="['chip', { 'chip--active': activeLevelStages.has(stage) }]" @click="toggleLevelStageFilter(stage)">{{ stage }} Stage</button>
        </div>
        <div class="level-filter-group" role="group" aria-label="Filter levels by mode">
          <button v-for="mode in levelModeOptions" :key="mode" type="button" :aria-pressed="activeLevelModes.has(mode)" :class="['chip', { 'chip--active': activeLevelModes.has(mode) }]" @click="toggleLevelModeFilter(mode)">{{ mode }}</button>
        </div>
      </div>
      <div v-if="showsView('section')" class="level-select" role="list" aria-label="Playable arenas">
        <a v-for="(level, index) in filteredLevels" :key="level.id" :href="levelPath(level.id)" :aria-current="selectedLevel.id === level.id ? 'true' : undefined" :class="['level-chip', { 'level-chip--active': selectedLevel.id === level.id }]" @click="onPlainClick($event, () => selectLevelAndScroll(level.id))">
          <span :class="['status-tag', `status-tag--stages-${level.stageCount}`]">{{ level.stageCount }} Stage</span>
          <img class="level-chip__thumb" :src="level.media" :alt="`${level.name}`" />
          <span class="level-chip__number">{{ String(index + 1).padStart(2, '0') }}</span>
          <span>{{ level.name }}</span>
          <span class="level-chip__modes">
            <span v-for="mode in level.modes" :key="mode" class="level-chip__mode-badge">{{ mode }}</span>
          </span>
        </a>
        <div v-if="!filteredLevels.length" class="level-empty" role="status">
          <h3 class="level-empty__title">No Levels</h3>
          <p>No levels match this filter</p>
        </div>
      </div>
      <LandingTrail v-if="landing?.view === 'level'" section="levels" :name="selectedLevel.name" />
      <article v-if="showsView('level')" id="level-file" ref="levelFile" class="level-file" aria-live="polite">
        <div class="detail-nav">
          <button type="button" class="detail-nav__arrow detail-nav__arrow--solid" aria-label="Previous arena" @click="stepLevel(-1)">←</button>
          <div style="display: flex; gap: 1rem;">
            <button type="button" class="detail-nav__arrow" aria-label="Back to level select" @click="scrollToLevelSelect">↑</button>
            <button type="button" class="detail-nav__arrow" aria-label="Next arena" @click="stepLevel(1)">→</button>
          </div>
        </div>
        <div class="level-file__hero">
          <img :src="selectedLevel.slides[0]" :alt="`${selectedLevel.name} arena artwork`" />
        </div>
        <div class="level-file__copy">
          <div class="level-file__modes" aria-label="Supported modes">
              <!-- can also use this class .level-file__mode-badge -->
            <span class="eyebrow" style="margin-bottom: 0;">{{ selectedLevel.modes.join(', ') }}</span>
          </div>
          <component :is="fileHeading('level')" class="file-title">{{ selectedLevel.name }}</component>
          <p>{{ selectedLevel.description }}</p>
          <ul class="level-file__facts">
            <li>{{ selectedLevel.players }}</li>
            <li>{{ selectedLevel.unlock }}</li>
          </ul>
          <ol v-if="selectedLevel.parts.length > 1" class="level-file__parts" aria-label="Jump to a part">
            <li v-for="(part, index) in selectedLevel.parts" :key="part.name"><button type="button" @click="scrollToLevelPart(index)"><strong>{{ part.name }}</strong>{{ part.length }}</button></li>
          </ol>
        </div>
        <LevelParts :parts="selectedLevel.parts" @picture="openMediaGallery('level', 'pictures', $event)" @clip="openMediaGallery('level', 'video', $event)" />
      </article>
      <PageLinks v-if="landing?.view === 'level'" title="All Levels" :links="levels.map(({ id, name }) => ({ name, path: levelPath(id) }))" />
    </section>

    <section v-if="shows('enemies')" id="enemies" class="content-section routed-section content-section--enemies" aria-labelledby="enemies-title">
      <SectionHeading v-if="showsView('section')" title-id="enemies-title" kicker="07 / Enemies" title="Enemies & Bosses" intro="All versions have 3 enemy types and 2 boss types." style="margin-bottom: 2rem" />

      <div v-if="showsView('section', 'enemy')" class="subsection">
        <h3 v-if="showsView('section')" class="subsection__title">Enemies</h3>
        <div v-if="showsView('section')" class="entity-select" role="list" aria-label="Enemy roster">
          <a v-for="enemy in enemies" :key="enemy.id" :href="foePath(enemy.id)" :aria-current="selectedEnemy.id === enemy.id ? 'true' : undefined" :class="['entity-chip', { 'entity-chip--active': selectedEnemy.id === enemy.id }]" @click="onPlainClick($event, () => selectEnemyAndScroll(enemy.id))">
            <img class="entity-chip__thumb" :src="enemy.media" :alt="`${enemy.name} chip art`" />
            <span>{{ enemy.name }}</span>
          </a>
        </div>
        <LandingTrail v-if="landing?.view === 'enemy'" section="enemies" :name="selectedEnemy.name" />
        <article v-if="showsView('enemy')" id="enemy-file" ref="enemyFile" class="entity-file" aria-live="polite">
          <div class="detail-nav">
            <button type="button" class="detail-nav__arrow" aria-label="Previous enemy" @click="stepEnemy(-1)">←</button>
            <button type="button" class="detail-nav__arrow" aria-label="Next enemy" @click="stepEnemy(1)">→</button>
          </div>
          <div class="entity-file__hero">
            <img class="entity-file__portrait" :src="selectedEnemy.media" :alt="`${selectedEnemy.name} artwork`" />
          </div>
          <div class="entity-file__copy">
            <p class="eyebrow">Encounter file</p>
            <component :is="fileHeading('enemy')" class="file-title">{{ selectedEnemy.name }}</component>
            <p>{{ selectedEnemy.description }}</p>
            <ul class="level-file__facts">
              <li v-for="fact in selectedEnemy.facts" :key="fact">{{ fact }}</li>
              <li v-if="selectedEnemyLevel"><RouterLink :to="levelPath(selectedEnemyLevel.id)">{{ selectedEnemyLevel.name }}</RouterLink></li>
            </ul>
          </div>
          <LevelParts :parts="selectedEnemy.fight" label="How to fight this enemy" id-prefix="enemy-part" :numbered="false" @picture="openMediaGallery('enemy', 'pictures', $event)" @clip="openMediaGallery('enemy', 'video', $event)" />
        </article>
      </div>

      <div v-if="showsView('section', 'boss')" class="subsection">
        <h3 v-if="showsView('section')" class="subsection__title">Bosses</h3>
        <div v-if="showsView('section')" class="entity-select" role="list" aria-label="Boss encounters">
          <a v-for="boss in bosses" :key="boss.id" :href="foePath(boss.id)" :aria-current="selectedBoss.id === boss.id ? 'true' : undefined" :class="['entity-chip', { 'entity-chip--active': selectedBoss.id === boss.id }]" @click="onPlainClick($event, () => selectBossAndScroll(boss.id))">
            <img class="entity-chip__thumb" :src="boss.media" :alt="`${boss.name} chip art`" />
            <span>{{ boss.name }}</span>
          </a>
        </div>
        <LandingTrail v-if="landing?.view === 'boss'" section="enemies" :name="selectedBoss.name" />
        <article v-if="showsView('boss')" id="boss-file" ref="bossFile" class="entity-file" aria-live="polite">
          <div class="detail-nav">
            <button type="button" class="detail-nav__arrow" aria-label="Previous boss" @click="stepBoss(-1)">←</button>
            <button type="button" class="detail-nav__arrow" aria-label="Next boss" @click="stepBoss(1)">→</button>
          </div>
          <div class="entity-file__hero entity-file__hero--arena" :style="{ '--arena-media': `url(${selectedBoss.arenaMedia})` }">
            <img class="entity-file__portrait" :src="selectedBoss.media" :alt="`${selectedBoss.name} artwork`" />
          </div>
          <div class="entity-file__copy">
            <p class="eyebrow">Encounter file</p>
            <component :is="fileHeading('boss')" class="file-title">{{ selectedBoss.name }}</component>
            <p>{{ selectedBoss.description }}</p>
            <ul class="level-file__facts">
              <li v-for="fact in selectedBoss.facts" :key="fact">{{ fact }}</li>
              <li v-if="selectedBossLevel"><RouterLink :to="levelPath(selectedBossLevel.id)">{{ selectedBossLevel.name }}</RouterLink></li>
            </ul>
          </div>
          <LevelParts :parts="selectedBoss.fight" label="How to fight this boss" id-prefix="boss-part" :numbered="false" @picture="openMediaGallery('boss', 'pictures', $event)" @clip="openMediaGallery('boss', 'video', $event)" />
        </article>
      </div>
      <PageLinks v-if="landing?.view === 'enemy' || landing?.view === 'boss'" title="All Enemies & Bosses" :links="[...bosses, ...enemies].map(({ id, name }) => ({ name, path: foePath(id) }))" />
    </section>

    <section v-if="shows('unlocks')" id="unlocks" class="content-section routed-section content-section--unlocks" aria-labelledby="unlocks-title">
      <SectionHeading v-if="showsView('section')" title-id="unlocks-title" kicker="08 / Unlocks" title="Unlock All Content" intro="Progress differs between versions. Select a platform to get a guide for that specific version." style="margin-bottom: 2rem" />
      <HorizontalNav :items="unlockPlatforms" :model-value="selectedUnlockPlatform" @update:model-value="chooseUnlocks($event, selectedUnlockSection)" nav-label="Select a platform for unlock notes" />
      <UnlockGuide :guide="activeUnlockGuide" :page-title="landing?.view === 'unlock' ? unlocksName(activeUnlockGuide, selectedUnlockSection) : undefined" :category="selectedUnlockSection" @update:category="chooseUnlocks(selectedUnlockPlatform, $event)" />
      <PageLinks v-if="landing?.section === 'unlocks'" title="Every Unlock Guide" :links="guideLinks.unlocks" />
    </section>

    <section v-if="shows('history')" id="history" class="content-section routed-section content-section--history" aria-labelledby="history-title">
      <SectionHeading title-id="history-title" kicker="09 / History" title="A bright streak through fighting history" intro="Two games in fourteen months, then a very long wait. Here’s how Power Stone came to be, and how players kept it going." />
      <HistoryTimeline :entries="historyEntries" @picture="store.openLightbox" />

      <div class="history-block">
        <h3 class="history-block__title">How the first game took shape</h3>
        <ul class="history-stories">
          <li v-for="story in designStories" :key="story.title">
            <h4>{{ story.title }}</h4>
            <p>{{ story.text }}</p>
            <p class="history-source">Source: <a :href="story.source.href" target="_blank" rel="noopener noreferrer">{{ story.source.label }}</a></p>
          </li>
        </ul>
      </div>

      <div class="history-block">
        <h3 class="history-block__title">Who made Power Stone 2</h3>
        <dl class="history-credits">
          <div v-for="[role, name] in sequelCredits" :key="role"><dt>{{ role }}</dt><dd>{{ name }}</dd></div>
        </dl>
        <p class="history-source"><a :href="sequelCreditsSource.href" target="_blank" rel="noopener noreferrer">{{ sequelCreditsSource.label }}</a></p>
      </div>

      <div class="history-block">
        <h3 class="history-block__title">Every release date</h3>
        <div class="history-releases">
          <section v-for="release in releases" :key="release.title">
            <h4>{{ release.title }}</h4>
            <dl>
              <div v-for="[place, date] in release.dates" :key="place"><dt>{{ place }}</dt><dd>{{ date }}</dd></div>
            </dl>
          </section>
        </div>
        <p class="history-source">Some listings give August 24, 2000 for Europe. Stores and magazines of the time point to September: the 15th in France, the 22nd in the UK, Germany, and Italy, and the 27th in Spain.</p>
      </div>
    </section>

    <section v-if="shows('about')" id="about" class="content-section routed-section about" aria-labelledby="about-title">
      <div class="about__welcome">
        <SectionHeading title-id="about-title" kicker="10 / About Us" title="This site is made by fans" intro="Power Stone 2 deserves a guide as good as the game. This one is free, independent, and built for everyone from first-time players to people still chasing the last recipe." />
        <RouterLink class="about__host" to="/characters/mel" aria-label="Meet Mel, who runs the Item Shop"><img src="/media/characters/full/mel-full.png" alt="Mel, the Item Shop owner, holding out a hand in welcome" width="310" height="440" loading="lazy" /></RouterLink>
      </div>

      <h3 class="about__title">How this guide was made</h3>
      <ul class="about__methods">
        <li v-for="method in guideMethods" :key="method.title"><h4>{{ method.title }}</h4><p>{{ method.text }}</p></li>
      </ul>

      <h3 class="about__title">Where to go next</h3>
      <div class="about__links">
        <section v-for="group in aboutLinks" :key="group.title">
          <h4>{{ group.title }}</h4>
          <ul>
            <li v-for="link in group.links" :key="link.href"><a :href="link.href" target="_blank" rel="noopener noreferrer">{{ link.label }}</a><span>{{ link.text }}</span></li>
          </ul>
        </section>
      </div>

      <div class="about__contact">
        <div>
          <h3>Spotted a mistake?</h3>
          <p>Tell us what’s wrong or missing, and which version you play. Write to <a :href="`mailto:${contactEmail}`">{{ contactEmail }}</a>.</p>
        </div>
        <a class="button button--primary" :href="`mailto:${contactEmail}?subject=Field%20Guide%20correction`">Email us</a>
      </div>

      <p class="about__credit">Made by <a href="https://github.com/ERDAgent" target="_blank" rel="noopener noreferrer">ERDAgent</a>, with help from <a href="https://github.com/EricRoseDev" target="_blank" rel="noopener noreferrer">EricRoseDev</a>. You can read the site’s code <a href="https://github.com/ERDAgent/ps2fg" target="_blank" rel="noopener noreferrer">on GitHub</a>.</p>
      <p class="about__credit">This is a non-commercial fan site, not affiliated with or endorsed by Capcom. Power Stone 2 and all its art, characters, and names belong to Capcom Co., Ltd. and their respective owners.</p>
    </section>
  </div>
  <Lightbox v-if="!focused" />
  <MediaGalleryDialog v-if="!focused" :title="galleryTitle" :items="galleryItems" :active-index="openGallery?.index ?? null" @close="closeMediaGallery" @next="nextGalleryItem" @previous="previousGalleryItem" />
</template>
