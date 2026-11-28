import type { ReactNode } from 'react'

import { Button } from '@/shared/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/shared/ui/dialog'

import type { Campaign } from '../campaigns/useCampaigns'
import { Journal } from '../journal/Journal'
import { NoteComposer } from '../journal/NoteComposer'
import { useJournal, type JournalEntry } from '../journal/useJournal'

interface Scene {
  session: number
  scene: number
}

/** The Journal's own props, from the campaign, for the sessions and entries it is given. */
function JournalOf({
  campaign,
  sessions,
  entries,
  current,
}: {
  campaign: Campaign
  sessions: Campaign['sessions']
  entries: JournalEntry[]
  current: Scene | null
}) {
  return (
    <Journal
      campaignId={campaign.id}
      sessions={sessions}
      sceneTypes={campaign.sceneTypes}
      tags={campaign.tags}
      sheet={campaign.pinnedRelease.sheet}
      trackers={campaign.trackers}
      npcs={campaign.npcs}
      characters={campaign.characters}
      oracleTables={campaign.oracleTables}
      current={current}
      entries={entries}
      currencyUnit={campaign.pinnedRelease.currency?.unit ?? null}
    />
  )
}

/**
 * What the notebook reads: the current scene first, then the rest of the journal, both through
 * the Play page's own `Journal`, which renders every entry.
 */
function NotebookPages({
  campaign,
  current,
  thisSceneOnly = false,
}: {
  campaign: Campaign
  current: Scene | null
  /** Only the current scene's entries, as on the table; the whole journal otherwise. */
  thisSceneOnly?: boolean
}) {
  const journal = useJournal(campaign.id)
  if (journal.status === 'pending') {
    return <p className="text-muted-foreground">Loading the journal…</p>
  }
  if (journal.status === 'error') {
    return (
      <p role="alert" className="text-sm text-destructive">
        {journal.error.message}
      </p>
    )
  }
  const isCurrent = (session: number, scene: number) =>
    current?.session === session && current.scene === scene
  const now = campaign.sessions
    .filter(({ number }) => number === current?.session)
    .map((session) => ({
      ...session,
      scenes: session.scenes.filter(({ number }) => isCurrent(session.number, number)),
    }))
  const earlier = campaign.sessions.map((session) => ({
    ...session,
    scenes: session.scenes.filter(({ number }) => !isCurrent(session.number, number)),
  }))
  const entriesNow = journal.data.filter((e) => isCurrent(e.sessionNumber, e.sceneNumber))
  const entriesEarlier = journal.data.filter((e) => !isCurrent(e.sessionNumber, e.sceneNumber))

  return (
    <div className="space-y-8">
      {current !== null && (
        <Pages title={thisSceneOnly ? 'In this scene' : 'This scene'}>
          <JournalOf campaign={campaign} sessions={now} entries={entriesNow} current={current} />
        </Pages>
      )}
      {!thisSceneOnly &&
        (current === null ||
          entriesEarlier.length > 0 ||
          earlier.some((s) => s.scenes.length > 0)) && (
          <Pages title={current === null ? 'The journal' : 'Earlier in the journal'}>
            <JournalOf
              campaign={campaign}
              sessions={earlier}
              entries={entriesEarlier}
              current={current}
            />
          </Pages>
        )}
    </div>
  )
}

function Pages({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section aria-label={title} className="space-y-3">
      <h2 className="font-heading text-section-title">{title}</h2>
      {children}
    </section>
  )
}

/**
 * The notebook on the table (D7): always visible below the mat, with this scene's entries and the
 * note box. "Open the whole notebook" opens the full journal full screen, its close at the top and
 * in view while the content scrolls (D11).
 */
export function Notebook({ campaign }: { campaign: Campaign }) {
  const current: Scene | null =
    campaign.currentSessionNumber === null || campaign.currentSceneNumber === null
      ? null
      : { session: campaign.currentSessionNumber, scene: campaign.currentSceneNumber }

  return (
    <section
      aria-label="Notebook"
      className="space-y-3 rounded-xl bg-card p-3 text-card-foreground shadow-card ring-1 ring-foreground/10"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-heading text-panel-title">Notebook</h2>
        <WholeNotebook campaign={campaign} current={current} />
      </div>
      <Composer campaignId={campaign.id} current={current} />
      {current !== null && <NotebookPages campaign={campaign} current={current} thisSceneOnly />}
    </section>
  )
}

function Composer({ campaignId, current }: { campaignId: string; current: Scene | null }) {
  return (
    <div className="space-y-2">
      {current === null && (
        <p className="text-sm text-muted-foreground">Start a scene to write in the journal.</p>
      )}
      <NoteComposer campaignId={campaignId} disabled={current === null} current={current} />
    </div>
  )
}

/** The whole journal, full screen. The close sits in a header that stays while the pages scroll. */
function WholeNotebook({ campaign, current }: { campaign: Campaign; current: Scene | null }) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button type="button" variant="outline" size="sm">
          Open the whole notebook
        </Button>
      </DialogTrigger>
      <DialogContent className="inset-0 top-0 left-0 h-dvh max-h-dvh w-screen max-w-none translate-x-0 translate-y-0 content-start gap-4 rounded-none p-4 text-base md:p-6">
        <div className="sticky top-0 z-10 -mx-4 -mt-4 flex items-start justify-between gap-3 bg-popover p-4 shadow-sm md:-mx-6 md:-mt-6 md:p-6">
          <DialogHeader>
            <DialogTitle className="text-xl">Notebook</DialogTitle>
            <DialogDescription>
              Read the journal, this scene first, and write a note in the current scene.
            </DialogDescription>
          </DialogHeader>
          <DialogClose asChild>
            <Button type="button" variant="outline">
              Close
            </Button>
          </DialogClose>
        </div>
        <div className="[&_textarea]:min-h-80">
          <Composer campaignId={campaign.id} current={current} />
        </div>
        <NotebookPages campaign={campaign} current={current} />
      </DialogContent>
    </Dialog>
  )
}
