<script setup lang="ts">
import { computed, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { characters } from '@/data/world'
import { fighterPath } from '@/utils/fighters'

defineProps<{ selectedId: string }>()

const columns = [
  { key: 'attack', label: 'Attack' },
  { key: 'toughness', label: 'Toughness' },
  { key: 'speed', label: 'Speed' },
  { key: 'jump', label: 'Jump' },
] as const
type SortKey = typeof columns[number]['key'] | 'name'

const fighters = characters.flatMap(character => character.characteristics
  ? [{ character, stats: character.characteristics }]
  : [])
/** The number in a value such as "25 per hit" or "Takes 112%". */
const amount = (value: string) => Number(value.match(/\d+/)?.[0] ?? 0)
const shortValue = (value: string) => value.match(/\d+%?/)?.[0] ?? value

const sortKey = ref<SortKey>('attack')
const reversed = ref(false)
function sortBy(key: SortKey) {
  reversed.value = sortKey.value === key ? !reversed.value : false
  sortKey.value = key
}
/** Names run A to Z and stats best first. Toughness is damage taken, so its best is the lowest. */
const lowestFirst = computed(() => (sortKey.value === 'name' || sortKey.value === 'toughness') !== reversed.value)
const rows = computed(() => {
  const key = sortKey.value
  const direction = lowestFirst.value ? 1 : -1
  return [...fighters].sort((a, b) => direction * (key === 'name'
    ? a.character.name.localeCompare(b.character.name)
    : amount(a.stats[key].value) - amount(b.stats[key].value)))
})
const ariaSort = (key: SortKey) => sortKey.value !== key ? undefined : lowestFirst.value ? 'ascending' : 'descending'
</script>

<template>
  <section id="compare-fighters" class="fighter-compare" aria-labelledby="fighter-compare-title">
    <h3 id="fighter-compare-title">Compare Fighters</h3>
    <p id="fighter-compare-note">Select a heading to sort. Attack is the damage of a first hit. Toughness is how much damage gets through, so lower is better. Speed and jump are compared with Falcon.</p>
    <table aria-labelledby="fighter-compare-title" aria-describedby="fighter-compare-note">
      <thead>
        <tr>
          <th v-for="column in [{ key: 'name', label: 'Fighter' } as const, ...columns]" :key="column.key" scope="col" :aria-sort="ariaSort(column.key)">
            <button type="button" @click="sortBy(column.key)">{{ column.label }}<span aria-hidden="true">{{ sortKey === column.key ? (lowestFirst ? '▲' : '▼') : '' }}</span></button>
          </th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="{ character, stats } in rows" :key="character.id" :class="{ 'fighter-compare__row--active': character.id === selectedId }">
          <th scope="row">
            <RouterLink :to="fighterPath(character.id)" :style="{ '--character-color': character.color }">
              <img v-if="character.media" :src="character.media" alt="" loading="lazy" />{{ character.name }}
            </RouterLink>
          </th>
          <td v-for="column in columns" :key="column.key"><span :class="['badge', `badge--${stats[column.key].level}`]">{{ shortValue(stats[column.key].value) }}<span class="sr-only">, {{ stats[column.key].level }}</span></span></td>
        </tr>
      </tbody>
    </table>
  </section>
</template>
