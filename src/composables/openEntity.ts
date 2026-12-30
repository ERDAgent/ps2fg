import { useRouter } from 'vue-router'
import type { EntityId } from '@/data/types'
import { useGuideStore } from '@/stores/guide'
import { entityPath } from '@/utils/entities'

/** Opens an item's page from elsewhere on the site, clearing any filters that would hide it. */
export function useOpenEntity() {
  const router = useRouter()
  const store = useGuideStore()
  return async (id: EntityId) => {
    // The address changes first, so the catalog doesn't answer the cleared filters with a change of its own.
    const failure = await router.push(entityPath(id))
    store.viewEntityInCatalog(id)
    // Already at this address: the router doesn't scroll, so do it here.
    if (failure) document.getElementById('item-detail')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
}
