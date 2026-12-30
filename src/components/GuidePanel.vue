<script setup lang="ts">
/** The panel under a row of folder tabs: a yellow introduction above a dark body. */
defineProps<{ eyebrow: string; title: string; intro: string; status: string; sourceNote: string; /** Set when this guide is what the page is about. */ pageTitle?: string }>()
</script>

<template>
  <article class="guide-panel gradient-border" aria-live="polite">
    <header class="guide-panel__intro">
      <p class="platform-label">{{ eyebrow }}</p>
      <component :is="pageTitle ? 'h1' : 'h3'" class="guide-panel__title">{{ pageTitle ?? title }}</component>
      <p>{{ intro }}</p>
      <span class="status-tag">{{ status }}</span>
    </header>
    <slot name="tabs" />
    <div class="guide-panel__body">
      <slot />
      <p class="guide-panel__source">{{ sourceNote }}</p>
    </div>
  </article>
</template>
