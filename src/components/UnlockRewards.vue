<script setup lang="ts">
import { computed } from 'vue'
import type { UnlockReward } from '@/data/unlocks'

const props = defineProps<{ rewards: readonly UnlockReward[] }>()

/** Fills whole rows where it can: 2, 3 or 4 across. One or two sit beside their pictures. */
const columns = computed(() => {
  const count = props.rewards.length
  return count % 4 === 0 ? 4 : count % 3 === 0 ? 3 : Math.min(count, 2)
})
</script>

<template>
  <ul :class="['unlock-rewards', { 'unlock-rewards--wide': rewards.length < 3 }]" :style="{ '--columns': columns }">
    <li v-for="reward in rewards" :key="reward.name">
      <RouterLink :to="reward.to" :class="['unlock-reward', `unlock-reward--${reward.kind}`]">
        <span class="unlock-reward__picture"><img :src="reward.image" alt="" loading="lazy" /></span>
        <span class="unlock-reward__copy">
          <span class="unlock-reward__cost">{{ reward.cost }}</span>
          <strong>{{ reward.name }}</strong>
          <span v-if="reward.note" class="unlock-reward__note">{{ reward.note }}</span>
        </span>
      </RouterLink>
    </li>
  </ul>
</template>
