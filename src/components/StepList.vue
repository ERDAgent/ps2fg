<script setup lang="ts">
import type { UnlockStep } from '@/data/unlocks'

defineProps<{ steps: readonly UnlockStep[] }>()
</script>

<template>
  <ol class="step-cards">
    <li v-for="(step, index) in steps" :key="step.title" class="step-card">
      <span v-if="steps.length > 1" class="step-card__number" aria-hidden="true">{{ index + 1 }}</span>
      <div class="step-card__copy">
        <img v-if="step.image" class="step-card__image" :src="step.image" alt="" />
        <h5>{{ step.title }}</h5>
        <p>{{ step.description }}</p>
        <span v-if="step.requirement" class="step-card__requirement">{{ step.requirement }}</span>
        <a v-if="step.link && 'href' in step.link" class="text-link step-card__link" :href="step.link.href" target="_blank" rel="noopener noreferrer">{{ step.link.label }} ↗</a>
        <RouterLink v-else-if="step.link" class="text-link step-card__link" :to="step.link.to">{{ step.link.label }} →</RouterLink>
      </div>
    </li>
  </ol>
</template>
