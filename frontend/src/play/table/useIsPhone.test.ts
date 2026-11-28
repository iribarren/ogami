import { act, renderHook } from '@testing-library/react'

import { useIsPhone } from './useIsPhone'

afterEach(() => {
  Reflect.deleteProperty(window, 'matchMedia')
})

describe('useIsPhone', () => {
  it('is false without matchMedia', () => {
    expect(renderHook(() => useIsPhone()).result.current).toBe(false)
  })

  it('follows the media query when it changes, and stops listening on unmount', () => {
    const listeners = new Set<() => void>()
    let matches = true
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      writable: true,
      value: () => ({
        get matches() {
          return matches
        },
        addEventListener: (_type: string, listener: () => void) => listeners.add(listener),
        removeEventListener: (_type: string, listener: () => void) => listeners.delete(listener),
      }),
    })
    const { result, unmount } = renderHook(() => useIsPhone())
    expect(result.current).toBe(true)

    matches = false
    act(() => {
      listeners.forEach((listener) => {
        listener()
      })
    })
    expect(result.current).toBe(false)

    unmount()
    expect(listeners.size).toBe(0)
  })
})
