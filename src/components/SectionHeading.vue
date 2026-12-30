<script setup lang="ts">
import { useLanding } from '@/utils/landing'

const props = defineProps<{ kicker: string; title: string; intro?: string; titleId?: string }>()
/** The main heading when the visitor landed on this section's own page. */
const landing = useLanding()
const isPageTitle = landing?.view === 'section' && props.titleId === `${landing.section}-title`
</script>
<template>
  <header class="section-heading">
    <p class="section-heading__kicker">{{ kicker }}</p>
    <component :is="isPageTitle ? 'h1' : 'h2'" :id="titleId" class="section-heading__title">{{ title }}</component>
    <p class="section-heading__intro"><slot name="intro">{{ intro }}</slot></p>
  </header>
</template>
