<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { useClipPlayback } from '@/composables/clipPlayback'
import { highlights, matchSteps, overviewClip } from '@/data/overview'

defineProps<{ stats: readonly (readonly [value: number | string, label: string, to: string])[] }>()

const root = ref<HTMLElement | null>(null)
useClipPlayback(root)

const cards = ref<HTMLElement | null>(null)
const flipped = ref(false)
let observer: IntersectionObserver | null = null
onMounted(() => {
  if (!cards.value) return
  observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return
    flipped.value = true
    observer?.disconnect()
  }, { threshold: 0.3 })
  observer.observe(cards.value)
})
onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <div ref="root" class="overview">
    <div class="overview__feature">
      <figure class="overview__clip">
        <video :src="overviewClip.video" :poster="overviewClip.poster" muted loop playsinline preload="none" width="800" height="500" aria-label="Four fighters brawl on the deck of a flying airship while an eagle swoops past" />
        <figcaption>A four-way fight in Blue Sky Area</figcaption>
      </figure>
      <div class="overview__copy">
        <p>With expert controls from legendary Capcom, Power Stone 2 brings timeless fun and replayability.</p>
        <p>Discover a lost world of arena fighting and enter the Power Stone world!</p>
        <ul class="overview__stats">
          <li v-for="[value, label, to] in stats" :key="label"><RouterLink :to="to"><strong>{{ value }}</strong> {{ label }}</RouterLink></li>
        </ul>
      </div>
    </div>

    <div ref="cards" class="overview__cards">
      <article v-for="(card, index) in highlights" :key="card.title" :class="['flip-card', { 'flip-card--flipped': flipped }]">
        <div class="flip-card__inner" :style="{ transitionDelay: `${index * 200}ms` }">
          <div class="flip-card__face flip-card__face--front"><img :src="card.front" alt="" loading="lazy" /></div>
          <div class="flip-card__face flip-card__face--back">
            <video class="flip-card__video" :src="card.video" :poster="card.poster" muted loop playsinline preload="none" width="320" height="448" tabindex="-1" aria-hidden="true" />
            <h3>{{ card.title }}</h3>
            <p>{{ card.text }}</p>
          </div>
        </div>
      </article>
    </div>

    <h3 class="overview__title">How matches work</h3>
    <ol class="overview__steps">
      <li v-for="step in matchSteps" :key="step.title">
        <video :src="step.video" :poster="step.poster" muted loop playsinline preload="none" width="800" height="500" tabindex="-1" aria-hidden="true" />
        <div>
          <h4>{{ step.title }}</h4>
          <p>{{ step.text }}</p>
          <RouterLink :to="step.to">{{ step.label }}</RouterLink>
        </div>
      </li>
    </ol>
  </div>
</template>
