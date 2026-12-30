<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'

// The highlight reel beside the title. It plays only while it's on screen, stays paused once a visitor
// pauses it, and waits for the play button when they've asked for less motion.
const video = ref<HTMLVideoElement | null>(null)
const playing = ref(false)
let wanted = true
let observer: IntersectionObserver | null = null

function start() {
  video.value?.play()?.catch(() => {})
}

function toggle() {
  wanted = !playing.value
  if (wanted) start()
  else video.value?.pause()
}

onMounted(() => {
  wanted = !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  if (typeof IntersectionObserver === 'undefined' || !video.value) return
  observer = new IntersectionObserver(([entry]) => {
    if (!entry?.isIntersecting) video.value?.pause()
    else if (wanted) start()
  }, { threshold: 0.2 })
  observer.observe(video.value)
})
onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <div class="hero__media">
    <video
      ref="video"
      class="hero__video"
      src="/media/videos/home-reel.mp4"
      poster="/media/videos/home-reel-poster.webp"
      width="800"
      height="600"
      muted
      loop
      playsinline
      preload="metadata"
      aria-hidden="true"
      @play="playing = true"
      @pause="playing = false"
    />
    <button class="hero__media-toggle" type="button" :aria-label="playing ? 'Pause the highlight reel' : 'Play the highlight reel'" @click="toggle">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path :d="playing ? 'M7 5h4v14H7zM13 5h4v14h-4z' : 'M8 5v14l11-7z'" /></svg>
    </button>
    <span class="hero__media-label">Power Stone 2 in motion</span>
  </div>
</template>
