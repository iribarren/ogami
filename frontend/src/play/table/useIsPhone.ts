import { useSyncExternalStore } from 'react'

/** Below Tailwind's `lg` (64rem): where the table turns into the phone layout (D10). */
const phoneQuery = '(max-width: 63.99rem)'

const hasMatchMedia = () => typeof window.matchMedia === 'function'

function subscribe(onChange: () => void) {
  if (!hasMatchMedia()) {
    return () => undefined
  }
  const query = window.matchMedia(phoneQuery)
  query.addEventListener('change', onChange)
  return () => {
    query.removeEventListener('change', onChange)
  }
}

/** Whether the table is laid out for a phone. Layout is CSS; this is only for what CSS cannot say. */
export function useIsPhone(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => hasMatchMedia() && window.matchMedia(phoneQuery).matches,
    () => false,
  )
}
