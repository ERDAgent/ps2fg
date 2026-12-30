<script setup lang="ts">
import { computed, ref } from 'vue'
import { useClipPlayback } from '@/composables/clipPlayback'
import type { LevelPart } from '@/data/world'

const props = withDefaults(defineProps<{ parts: readonly LevelPart[]; label?: string; idPrefix?: string; numbered?: boolean }>(), { label: 'Parts of this level', idPrefix: 'level-part', numbered: true })
/** Both carry a position counted across the whole level, to match the gallery. */
const emit = defineEmits<{ picture: [index: number]; clip: [index: number] }>()

const firstClip = computed(() => props.parts.map((_, index) => props.parts.slice(0, index).reduce((sum, part) => sum + part.clips.length, 0)))

const root = ref<HTMLElement | null>(null)
useClipPlayback(root, () => props.parts)
</script>

<template>
  <ol ref="root" class="level-parts" :aria-label="label">
    <li v-for="(part, index) in parts" :id="`${idPrefix}-${index + 1}`" :key="part.picture" class="level-part">
      <button type="button" class="level-part__picture" :aria-label="`Enlarge picture: ${part.name}`" @click="emit('picture', index)">
        <img :src="part.picture" :alt="part.name" width="1280" height="960" loading="lazy" />
      </button>
      <div class="level-part__copy">
        <p class="level-part__length"><span v-if="numbered && parts.length > 1">Part {{ index + 1 }}</span> {{ part.length }}</p>
        <h4>{{ part.name }}</h4>
        <p>{{ part.summary }}</p>
        <h5>Tips</h5>
        <ul>
          <li v-for="tip in part.tips" :key="tip">{{ tip }}</li>
        </ul>
      </div>
      <div class="level-part__clips">
        <figure v-for="(clip, clipIndex) in part.clips" :key="clip.video">
          <button type="button" :aria-label="`Enlarge clip: ${clip.name}`" @click="emit('clip', firstClip[index] + clipIndex)">
            <video :src="clip.video" :poster="clip.poster" muted loop playsinline preload="none" width="800" height="500" tabindex="-1" />
          </button>
          <figcaption><strong>{{ clip.name }}</strong>{{ clip.caption }}</figcaption>
        </figure>
      </div>
    </li>
  </ol>
</template>
