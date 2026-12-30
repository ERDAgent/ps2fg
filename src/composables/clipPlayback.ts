import { onBeforeUnmount, onMounted, watch, type Ref, type WatchSource } from 'vue'

/** Plays the clips inside an element only while they're on screen, and never for people who ask for less motion. */
export function useClipPlayback(root: Ref<HTMLElement | null>, source?: WatchSource) {
  let observer: IntersectionObserver | null = null

  function watchClips() {
    observer?.disconnect()
    if (typeof IntersectionObserver === 'undefined' || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
    observer = new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        const video = target as HTMLVideoElement
        if (isIntersecting) video.play()?.catch(() => {})
        else video.pause()
      }
    }, { threshold: 0.4 })
    root.value?.querySelectorAll('video').forEach(video => observer!.observe(video))
  }

  onMounted(watchClips)
  if (source) watch(source, watchClips, { flush: 'post' })
  onBeforeUnmount(() => observer?.disconnect())
}
