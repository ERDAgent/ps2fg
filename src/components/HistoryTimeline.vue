<script setup lang="ts">
import { characters } from '@/data/world'
import type { HistoryEntry } from '@/data/history'
import { fighterPath } from '@/utils/fighters'

defineProps<{ entries: readonly HistoryEntry[] }>()
const emit = defineEmits<{ picture: [picture: { src: string; alt: string }] }>()

const gems = ['red', 'yellow', 'blue', 'green', 'orange', 'cyan', 'purple']
const originalCast = ['falcon', 'ayame', 'wang-tang', 'gunrock', 'rouge', 'ryoma', 'jack', 'galuda']
  .map(slug => characters.find(character => character.id === `character-${slug}`)!)
</script>

<template>
  <ol class="history-timeline">
    <li v-for="(entry, index) in entries" :key="entry.date" class="history-entry">
      <img class="history-entry__gem" :src="`/media/menus/stone-${gems[index % gems.length]}.png`" width="30" height="31" alt="" />
      <article :class="['history-card', { 'history-card--large': entry.picture || entry.showsOriginalCast }]">
        <button v-if="entry.picture" type="button" :class="['history-card__picture', `history-card__picture--${entry.picture.kind}`]" :aria-label="`Enlarge picture: ${entry.picture.alt}`" @click="emit('picture', entry.picture)">
          <img :src="entry.picture.src" :alt="entry.picture.alt" loading="lazy" />
        </button>
        <ul v-else-if="entry.showsOriginalCast" class="history-card__cast" aria-label="The original eight fighters">
          <li v-for="character in originalCast" :key="character.id">
            <RouterLink :to="fighterPath(character.id)"><img :src="`/media/characters/chips/${character.id.replace('character-', '')}-chip.png`" :alt="character.name" width="85" height="85" loading="lazy" /></RouterLink>
          </li>
        </ul>
        <div class="history-card__copy">
          <time :datetime="entry.date">{{ entry.dateLabel }}</time>
          <h3>{{ entry.title }}</h3>
          <p>{{ entry.text }}</p>
          <ul v-if="entry.facts" class="history-card__facts">
            <li v-for="fact in entry.facts" :key="fact">{{ fact }}</li>
          </ul>
          <p class="history-source">Source: <template v-for="(source, sourceIndex) in entry.sources" :key="source.href">{{ sourceIndex ? ', ' : '' }}<a :href="source.href" target="_blank" rel="noopener noreferrer">{{ source.label }}</a></template></p>
        </div>
      </article>
    </li>
  </ol>
</template>
