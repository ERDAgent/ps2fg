import { inject, nextTick, ref } from 'vue'
import type { InjectionKey, Ref } from 'vue'
import type { RouteLocationNormalized, Router } from 'vue-router'
import type { SectionId } from '@/data/content'
import { bossFromSlug } from '@/utils/foes'

/**
 * A landing is a visit that starts on a page the build saved as its own HTML file.
 * It begins focused, with only that page's content. The rest of the guide joins on the visitor's
 * first move, so search engines see one subject per address and people still get the whole guide.
 */
export interface Landing {
  readonly section: SectionId
  /** What the address opens inside the section, or the whole section. */
  readonly view: LandingView
  readonly focused: Ref<boolean>
}

/** Each kind of page, and what must not move on screen when the rest of the guide appears around it. */
const anchors = {
  fighter: '#fighter-file', level: '#level-file', item: '#item-detail', enemy: '#enemy-file', boss: '#boss-file',
  'play-system': '#select-system', 'play-mode': '#select-mode', 'play-venue': '#select-venue', unlock: '#unlocks .guide-panel',
} as const
export type LandingView = keyof typeof anchors | 'section'

export const landingKey: InjectionKey<Landing> = Symbol('landing')
export const useLanding = () => inject(landingKey, null)
export function createLanding({ name, params, meta }: Pick<RouteLocationNormalized, 'name' | 'params' | 'meta'>): Landing {
  const view = name === 'foe' ? (bossFromSlug(params.foe) ? 'boss' : 'enemy') : (name as string) in anchors ? name as LandingView : 'section'
  return { section: meta.section as SectionId, view, focused: ref(true) }
}

const firstMoves = ['pointermove', 'pointerdown', 'touchstart', 'wheel', 'keydown', 'scroll'] as const

/** Pictures above the page are still arriving for a moment after it opens. */
const SETTLE_MS = 4000

export function openOnFirstMove(landing: Landing, router: Router) {
  /** The page's subject, or what the visitor is touching when that's something else on the page. */
  function findAnchor(target: EventTarget | null) {
    const subject = document.querySelector(landing.view === 'section' ? `#${landing.section}` : anchors[landing.view])
    if (!(target instanceof Element) || !target.closest('#main-content') || target.contains(subject)) return subject
    return landing.view !== 'section' && subject?.contains(target) ? subject : target
  }
  let settle = () => {}
  async function open(event?: Event) {
    if (!landing.focused.value) return
    firstMoves.forEach(name => window.removeEventListener(name, open))
    const root = document.documentElement
    const anchor = findAnchor(event?.target ?? null)
    /** Distance from the top of the document, so the visitor's own scrolling doesn't count. */
    const anchorPosition = () => (anchor?.getBoundingClientRect().top ?? 0) + window.scrollY
    let position = anchorPosition()
    function holdPlace() {
      if (!anchor?.isConnected) return
      const moved = anchorPosition() - position
      if (!moved) return
      position += moved
      window.scrollBy({ top: moved, behavior: 'instant' })
    }
    // The browser's own correction would add to this one.
    root.style.overflowAnchor = 'none'
    landing.focused.value = false
    await nextTick()
    holdPlace()
    const observer = new ResizeObserver(holdPlace)
    observer.observe(document.body)
    settle = () => {
      observer.disconnect()
      root.style.overflowAnchor = ''
    }
    setTimeout(settle, SETTLE_MS)
  }
  firstMoves.forEach(name => window.addEventListener(name, open, { passive: true }))
  // Links need the section they lead to, and scroll there themselves.
  router.beforeEach(async () => {
    await open()
    settle()
  })
}
