<script setup lang="ts">
import { computed } from 'vue'
import { breadcrumbs } from '@/utils/pageMeta'

const props = defineProps<{ section: string; name: string }>()
const trail = computed(() => breadcrumbs(props.section, props.name, ''))
</script>

<template>
  <nav class="landing-trail" aria-label="Breadcrumb">
    <ol>
      <li v-for="(crumb, index) in trail" :key="crumb.name">
        <span v-if="index === trail.length - 1" aria-current="page">{{ crumb.name }}</span>
        <RouterLink v-else :to="crumb.path">{{ crumb.name }}</RouterLink>
      </li>
    </ol>
  </nav>
</template>
