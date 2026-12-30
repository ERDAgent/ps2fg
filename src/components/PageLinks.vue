<script setup lang="ts">
defineProps<{ title: string; links: readonly { name: string; path: string; note?: string }[] }>()
</script>

<template>
  <nav class="landing-more" aria-labelledby="landing-more-title">
    <h2 id="landing-more-title">{{ title }}</h2>
    <ul><li v-for="link in links" :key="link.path"><RouterLink :to="link.path">{{ link.name }}<small v-if="link.note">{{ link.note }}</small></RouterLink></li></ul>
  </nav>
</template>
