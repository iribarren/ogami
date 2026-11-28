import { BookOpen, Dices, Eye, Layers, UserRound, type LucideIcon } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'

import { cn } from '@/shared/lib/utils'
import { Button } from '@/shared/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTopBar,
} from '@/shared/ui/dialog'

import { openPlayPanelEvent } from '../campaigns/openPlayPanel'
import { useIsPhone } from './useIsPhone'

const docks = [
  { id: 'deck', label: 'Deck', icon: Layers, about: 'The deck of the current phase.' },
  { id: 'party', label: 'Party', icon: UserRound, about: 'Your characters and trackers.' },
  { id: 'dice', label: 'Dice', icon: Dices, about: 'Roll dice.' },
  { id: 'oracles', label: 'Oracles', icon: Eye, about: 'Ask an oracle.' },
  { id: 'story', label: 'Story', icon: BookOpen, about: 'Threads, NPCs, places and facts.' },
] as const satisfies readonly { id: string; label: string; icon: LucideIcon; about: string }[]

export type DockSheet = (typeof docks)[number]['id']

/** The sheet that holds each Play panel, for a link that asks for the panel to open (`openList`). */
const sheetOfPanel: Record<string, DockSheet> = {
  deck: 'deck',
  characters: 'party',
  trackers: 'party',
  dice: 'dice',
  oracles: 'oracles',
  threads: 'story',
  npcs: 'story',
  places: 'story',
  facts: 'story',
}

/**
 * The phone's dock (D10): five buttons fixed at the bottom, each opening a bottom sheet with the
 * same panels the desktop columns hold. The sheet is Radix's dialog anchored to the bottom, so it
 * traps the focus, closes on Escape and keeps its Close in a bar at the top while it scrolls (D11).
 * From `lg` up the dock is gone and the columns are on the table.
 */
export function TableDock({ sheets }: { sheets: Record<DockSheet, ReactNode> }) {
  const [open, setOpen] = useState<DockSheet | null>(null)
  const phone = useIsPhone()
  const current = docks.find(({ id }) => id === open)

  // A link to a panel (Threads, NPCs, Places) has no column to open on a phone: open its sheet.
  useEffect(() => {
    if (!phone) {
      return
    }
    const onOpen = (event: Event) => {
      const sheet = event instanceof CustomEvent ? sheetOfPanel[String(event.detail)] : undefined
      if (sheet !== undefined) {
        setOpen(sheet)
      }
    }
    window.addEventListener(openPlayPanelEvent, onOpen)
    return () => {
      window.removeEventListener(openPlayPanelEvent, onOpen)
    }
  }, [phone])

  return (
    <>
      <nav
        aria-label="Table tools"
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t bg-card pb-[env(safe-area-inset-bottom)] shadow-lg lg:hidden"
      >
        {docks.map(({ id, label, icon: Icon }) => (
          <Button
            key={id}
            type="button"
            variant="ghost"
            className={cn('h-14 flex-col gap-0.5 rounded-none text-xs', open === id && 'bg-muted')}
            onClick={() => {
              setOpen(id)
            }}
          >
            <Icon aria-hidden="true" />
            {label}
          </Button>
        ))}
      </nav>
      <Dialog
        open={current !== undefined}
        onOpenChange={(next) => {
          if (!next) {
            setOpen(null)
          }
        }}
      >
        <DialogContent className="top-auto bottom-0 left-0 max-h-[85dvh] w-full max-w-none translate-x-0 translate-y-0 content-start rounded-t-2xl rounded-b-none pb-6 text-base">
          <DialogTopBar>
            <DialogTitle className="text-lg">{current?.label}</DialogTitle>
            <DialogDescription className="sr-only">{current?.about}</DialogDescription>
          </DialogTopBar>
          {open !== null && sheets[open]}
        </DialogContent>
      </Dialog>
    </>
  )
}
