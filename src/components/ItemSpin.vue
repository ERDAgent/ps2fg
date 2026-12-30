<script lang="ts">
import { ref } from 'vue'
/** Stays as the visitor left it while they move between items. */
const playing = ref<boolean | null>(null)
</script>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, useTemplateRef } from 'vue'

// A spin is one picture with every frame in a grid. tools/item-art.ts makes them and has the same numbers.
const FRAMES = 60, COLUMNS = 10, SECONDS_PER_TURN = 7

const { width = 360, height = 360, ...props } = defineProps<{ still: string; spin: string; name: string; width?: number; height?: number }>()

const canvas = useTemplateRef<HTMLCanvasElement>('canvas')
const ready = ref(false)
const dragging = ref(false)
// Read once mounted: the saved HTML is the same for everyone.
const reducedMotion = ref(false)
const isPlaying = computed(() => playing.value ?? !reducedMotion.value)

let sheet: HTMLImageElement | null = null
let observer: IntersectionObserver | null = null
let loadTimer = 0, request = 0, last = 0, frame = 0, shown = -1, visible = true, dragX = 0

function draw() {
  const index = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES
  const context = canvas.value?.getContext('2d')
  if (index === shown || !context || !sheet) return
  shown = index
  context.clearRect(0, 0, width, height)
  context.drawImage(sheet, index % COLUMNS * width, Math.floor(index / COLUMNS) * height, width, height, 0, 0, width, height)
}

function tick(now: number) {
  request = 0
  if (!ready.value || !visible || dragging.value || !isPlaying.value) return
  frame += Math.min(now - last, 100) / 1000 * FRAMES / SECONDS_PER_TURN
  last = now
  draw()
  request = requestAnimationFrame(tick)
}

function resume() {
  if (request) return
  last = performance.now()
  request = requestAnimationFrame(tick)
}

function load() {
  if (sheet) return
  sheet = new Image()
  sheet.onload = () => {
    draw()
    ready.value = true
    resume()
  }
  sheet.src = props.spin
}

function togglePlaying() {
  playing.value = !isPlaying.value
  load()
  resume()
}

function startDrag(event: PointerEvent) {
  if (event.button !== 0) return
  load()
  dragging.value = true
  dragX = event.clientX
  canvas.value?.setPointerCapture(event.pointerId)
}

function drag(event: PointerEvent) {
  if (!dragging.value || !canvas.value) return
  // Dragging across the whole picture turns the item halfway round.
  frame += (event.clientX - dragX) / canvas.value.clientWidth * FRAMES / 2
  dragX = event.clientX
  draw()
}

function endDrag() {
  if (!dragging.value) return
  dragging.value = false
  resume()
}

onMounted(() => {
  reducedMotion.value = typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (typeof IntersectionObserver === 'function' && canvas.value) {
    observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) resume()
    })
    observer.observe(canvas.value)
  }
  // A short wait, so stepping quickly through items doesn't download every spin.
  if (isPlaying.value) loadTimer = window.setTimeout(load, 250)
})

onBeforeUnmount(() => {
  clearTimeout(loadTimer)
  cancelAnimationFrame(request)
  observer?.disconnect()
  if (sheet) {
    sheet.onload = null
    if (!sheet.complete) sheet.src = ''
  }
})
</script>

<template>
  <div :class="['item-spin', { 'item-spin--ready': ready, 'item-spin--dragging': dragging }]">
    <img :src="still" :alt="`${name} artwork`" :width="width" :height="height" />
    <canvas
      ref="canvas"
      :width="width"
      :height="height"
      aria-hidden="true"
      @pointerdown="startDrag"
      @pointermove="drag"
      @pointerup="endDrag"
      @pointercancel="endDrag"
    />
    <button type="button" class="item-spin__toggle" :aria-label="isPlaying ? 'Pause spin' : 'Play spin'" @click="togglePlaying">
      <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
        <path v-if="isPlaying" d="M6 4h4v16H6zM14 4h4v16h-4z" />
        <path v-else d="M7 4l13 8-13 8z" />
      </svg>
    </button>
  </div>
</template>
