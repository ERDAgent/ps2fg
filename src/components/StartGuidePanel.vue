<script setup lang="ts">
import GuidePanel from '@/components/GuidePanel.vue'
import StepList from '@/components/StepList.vue'
import type { StartGuide } from '@/data/gettingStarted'

defineProps<{ guide: StartGuide; pageTitle?: string }>()
</script>

<template>
  <GuidePanel :eyebrow="guide.eyebrow" :title="guide.title" :intro="guide.intro" :status="guide.status" :source-note="guide.sourceNote" :page-title="pageTitle">
    <StepList :steps="guide.steps" />
  </GuidePanel>
</template>
