import { existsSync, statSync } from 'node:fs'
import { mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import HomeReel from '@/components/HomeReel.vue'

const originalObserver = globalThis.IntersectionObserver
let onScreen: (visible: boolean) => void
let play: ReturnType<typeof vi.spyOn>
let pause: ReturnType<typeof vi.spyOn>

function setUp(reducedMotion: boolean) {
  vi.stubGlobal('matchMedia', () => ({ matches: reducedMotion }))
  globalThis.IntersectionObserver = class {
    constructor(callback: (entries: { isIntersecting: boolean }[]) => void) { onScreen = visible => callback([{ isIntersecting: visible }]) }
    observe() {}
    disconnect() {}
  } as unknown as typeof IntersectionObserver
  return mount(HomeReel)
}

describe('home page highlight reel', () => {
  beforeEach(() => {
    play = vi.spyOn(HTMLMediaElement.prototype, 'play').mockImplementation(function (this: HTMLMediaElement) { this.dispatchEvent(new Event('play')); return Promise.resolve() })
    pause = vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(function (this: HTMLMediaElement) { this.dispatchEvent(new Event('pause')) })
  })
  afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); globalThis.IntersectionObserver = originalObserver })

  it('has its video and poster, small enough for a home page', () => {
    expect(statSync('public/media/videos/home-reel.mp4').size).toBeLessThan(3_500_000)
    expect(existsSync('public/media/videos/home-reel-poster.webp')).toBe(true)
  })

  it('plays on screen, stops off screen, and stays paused once paused', async () => {
    const reel = setUp(false)
    onScreen(true)
    expect(play).toHaveBeenCalledTimes(1)
    onScreen(false)
    expect(pause).toHaveBeenCalledTimes(1)
    onScreen(true)
    await reel.vm.$nextTick()
    await reel.get('button').trigger('click')
    expect(reel.get('button').attributes('aria-label')).toBe('Play the highlight reel')
    onScreen(true)
    expect(play).toHaveBeenCalledTimes(2)
  })

  it('waits for the play button when less motion is asked for', async () => {
    const reel = setUp(true)
    onScreen(true)
    expect(play).not.toHaveBeenCalled()
    await reel.get('button').trigger('click')
    expect(play).toHaveBeenCalledTimes(1)
  })
})
