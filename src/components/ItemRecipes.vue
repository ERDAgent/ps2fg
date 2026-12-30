<script setup lang="ts">
import { computed } from 'vue'
import { getEntityById, getRecipesForResult, recipes } from '@/data'
import { cardMethods } from '@/data/mixing'
import type { EntityId, ItemRecord, MaterialRecord } from '@/data/types'
import { entityPath } from '@/utils/entities'

const props = defineProps<{ item: ItemRecord | MaterialRecord }>()
/** Materials are only ingredients. */
const result = computed(() => props.item.id.startsWith('item-') ? props.item as ItemRecord : null)
const link = (id: EntityId, quantity = 1) => ({ id, quantity, name: getEntityById(id)!.name, media: getEntityById(id)!.media, path: entityPath(id) })
/** Best odds first. */
const made = computed(() => (result.value ? getRecipesForResult(result.value.id) : [])
  .map(recipe => ({ id: recipe.id, success: recipe.success, ingredients: recipe.ingredients.map(({ id, quantity }) => link(id, quantity)) }))
  .sort((a, b) => b.success - a.success))
const cards = computed(() => result.value ? cardMethods(result.value) : [])
const uses = computed(() => [...new Set(recipes.filter(recipe => recipe.ingredients.some(({ id }) => id === props.item.id)).map(recipe => recipe.resultId))].map(id => link(id)))
</script>

<template>
  <section class="item-recipes" aria-labelledby="item-recipes-title">
    <h2 id="item-recipes-title">{{ item.name }} Recipes</h2>
    <template v-if="made.length">
      <p>{{ made.length === 1 ? 'One recipe makes' : `${made.length} recipes make` }} the {{ item.name }}. The percentage is the chance that the mix works. A failed mix gives you a Coupon.</p>
      <ul class="item-recipes__list">
        <li v-for="recipe in made" :key="recipe.id">
          <span class="item-recipes__formula">
            <template v-for="(ingredient, index) in recipe.ingredients" :key="ingredient.id">
              <span v-if="index" aria-hidden="true">+</span>
              <RouterLink :to="ingredient.path"><img v-if="ingredient.media" :src="ingredient.media" alt="" width="40" height="40" loading="lazy" />{{ ingredient.name }}<template v-if="ingredient.quantity > 1"> ×{{ ingredient.quantity }}</template></RouterLink>
            </template>
          </span>
          <b>{{ recipe.success }}%</b>
        </li>
      </ul>
    </template>
    <p v-else-if="result">No ordinary recipe makes the {{ item.name }}.</p>
    <template v-if="cards.length">
      <h3>With an essence card</h3>
      <dl><div v-for="method in cards" :key="method.card"><dt>{{ method.card }}</dt><dd>{{ method.instruction }}</dd></div></dl>
    </template>
    <template v-if="uses.length">
      <h3 v-if="result">Items made with {{ item.name }}</h3>
      <p v-else>Mix {{ item.name }} with the right ingredient to make {{ uses.length === 1 ? 'this item' : `any of these ${uses.length} items` }}.</p>
      <ul class="item-recipes__uses"><li v-for="use in uses" :key="use.id"><RouterLink :to="use.path">{{ use.name }}</RouterLink></li></ul>
    </template>
  </section>
</template>
