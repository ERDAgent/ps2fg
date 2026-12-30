<script setup lang="ts">
import { computed, watch } from 'vue'
import GuidePanel from '@/components/GuidePanel.vue'
import HorizontalNav from '@/components/HorizontalNav.vue'
import StepList from '@/components/StepList.vue'
import UnlockRewards from '@/components/UnlockRewards.vue'
import { FIRST_UNLOCK_SECTION } from '@/utils/guides'
import type { PlatformUnlockGuide } from '@/data/unlocks'

const props = defineProps<{ guide: PlatformUnlockGuide; pageTitle?: string }>()

// The chosen section stays put when the platform changes, so versions are easy to compare.
const selectedCategoryId = defineModel<string>('category', { default: FIRST_UNLOCK_SECTION })
watch(() => props.guide, ({ categories }) => {
  if (!categories.some(category => category.id === selectedCategoryId.value)) selectedCategoryId.value = categories[0].id
})
const activeCategory = computed(() => props.guide.categories.find(category => category.id === selectedCategoryId.value) ?? props.guide.categories[0])
</script>

<template>
  <GuidePanel :eyebrow="guide.eyebrow" :title="guide.title" :intro="guide.intro" :status="guide.status" :source-note="guide.sourceNote" :page-title="pageTitle">
    <template #tabs>
      <HorizontalNav v-model="selectedCategoryId" :items="guide.categories" variant="bar" nav-label="Select an unlock guide section" />
    </template>
    <template v-if="activeCategory.rewards">
      <h4 class="guide-panel__heading">What you unlock</h4>
      <UnlockRewards :rewards="activeCategory.rewards" />
    </template>
    <template v-if="activeCategory.steps.length">
      <h4 v-if="activeCategory.rewards" class="guide-panel__heading">How it works</h4>
      <StepList :steps="activeCategory.steps" />
    </template>
  </GuidePanel>
</template>
