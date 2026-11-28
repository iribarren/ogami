import type { ListKind } from '../lists/useLists'

/** The event that asks the Play panel with this `id` to open and come into view. */
export const openPlayPanelEvent = 'ogami:open-play-panel'

/** Opens the Play panel (`threads`, `npcs`…) wherever it is on the page, expanding it if collapsed. */
export function openPlayPanel(id: string): void {
  window.dispatchEvent(new CustomEvent<string>(openPlayPanelEvent, { detail: id }))
}

/** Opens the panel of a list kind: what a link to a Thread, NPC or Place leads to. */
export function openList(kind: ListKind): void {
  openPlayPanel({ npc: 'npcs', thread: 'threads', place: 'places' }[kind])
}
