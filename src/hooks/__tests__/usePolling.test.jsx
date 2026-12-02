import { render } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import usePolling from '../usePolling.js'

function PollingHarness({ callback, intervalMs = 10000, enabled = true }) {
  usePolling(callback, intervalMs, enabled)
  return null
}

function setVisibility(state) {
  Object.defineProperty(document, 'visibilityState', {
    value: state,
    configurable: true,
  })
}

describe('usePolling hook (P1-4)', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    setVisibility('visible')
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
    setVisibility('visible')
  })

  it('memanggil callback tiap interval, berhenti saat tab hidden, dan segar saat tab kembali visible', () => {
    const cb = vi.fn()
    render(<PollingHarness callback={cb} intervalMs={10000} enabled={true} />)

    vi.advanceTimersByTime(10000)
    expect(cb).toHaveBeenCalledTimes(1)

    setVisibility('hidden')
    document.dispatchEvent(new Event('visibilitychange'))
    vi.advanceTimersByTime(20000)
    expect(cb).toHaveBeenCalledTimes(1)

    setVisibility('visible')
    document.dispatchEvent(new Event('visibilitychange'))
    expect(cb).toHaveBeenCalledTimes(2)
  })

  it('langsung memuat ulang pada event storage key smartcampus-* saat tab visible dan mengabaikan key lain atau saat hidden', () => {
    const cb = vi.fn()
    render(<PollingHarness callback={cb} intervalMs={10000} enabled={true} />)

    window.dispatchEvent(new StorageEvent('storage', { key: 'smartcampus-queues' }))
    expect(cb).toHaveBeenCalledTimes(1)

    window.dispatchEvent(new StorageEvent('storage', { key: 'other-app-key' }))
    expect(cb).toHaveBeenCalledTimes(1)

    setVisibility('hidden')
    window.dispatchEvent(new StorageEvent('storage', { key: 'smartcampus-queues' }))
    expect(cb).toHaveBeenCalledTimes(1)
  })
})
