import { useEffect, useRef, type RefObject } from 'react'

/**
 * Gives the focus back to the card that opened the scene once it closes (D6). The "Play"
 * stand-in is replaced by the real card once a scene starts: follow it.
 */
export function useReturnFocus(open: boolean, opener: RefObject<HTMLElement | null>) {
  const wasOpen = useRef(false)
  useEffect(() => {
    if (wasOpen.current && !open) {
      const target = opener.current?.isConnected
        ? opener.current
        : document.querySelector<HTMLElement>('[data-scene-opener]')
      target?.focus()
    }
    wasOpen.current = open
  }, [open, opener])
}
