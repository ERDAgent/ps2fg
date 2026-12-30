import { mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import ItemSpin from '@/components/ItemSpin.vue'

const requested: string[] = []
class FakeImage {
  onload: (() => void) | null = null
  complete = true
  set src(value: string) { requested.push(value); this.onload?.() }
}

const drawImage = vi.fn()
const props = { still: '/still.webp', spin: '/spin.webp', name: 'Gun' }

describe('item spin', () => {
  beforeEach(() => {
    requested.length = 0
    drawImage.mockClear()
    vi.useFakeTimers()
    vi.stubGlobal('Image', FakeImage)
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({ clearRect: vi.fn(), drawImage } as never)
  })
  afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); vi.restoreAllMocks() })

  it('shows the still first, then loads the spin and turns through its frames', async () => {
    const wrapper = mount(ItemSpin, { props })
    expect(wrapper.find('img').attributes()).toMatchObject({ src: '/still.webp', alt: 'Gun artwork' })
    expect(requested).toEqual([])
    vi.advanceTimersByTime(300)
    await nextTick()
    expect(requested).toEqual(['/spin.webp'])
    expect(wrapper.classes()).toContain('item-spin--ready')
    vi.advanceTimersByTime(1500)
    expect(drawImage.mock.calls.length).toBeGreaterThan(5)
    wrapper.unmount()
  })

  it('does not download a spin for an item that was only passed by', () => {
    mount(ItemSpin, { props }).unmount()
    vi.advanceTimersByTime(1000)
    expect(requested).toEqual([])
  })

  it('stops when paused, and stays paused for the next item', async () => {
    const wrapper = mount(ItemSpin, { props })
    vi.advanceTimersByTime(300)
    await wrapper.find('button').trigger('click')
    vi.advanceTimersByTime(50)
    const drawn = drawImage.mock.calls.length
    vi.advanceTimersByTime(1000)
    expect(drawImage.mock.calls.length).toBe(drawn)
    wrapper.unmount()
    const next = mount(ItemSpin, { props })
    expect(next.find('button').attributes('aria-label')).toBe('Play spin')
    await next.find('button').trigger('click')
    expect(next.find('button').attributes('aria-label')).toBe('Pause spin')
    next.unmount()
  })
})
