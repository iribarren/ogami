import { useState } from 'react'

import { Button } from '@/shared/ui/button'

import { playPosition } from '../campaigns/playPosition'
import { SessionControls } from '../campaigns/SessionControls'
import { useStartSession, type Campaign } from '../campaigns/useCampaigns'
import { GuidedControls, PauseGuidance } from '../flow/GuidedParts'
import type { useFlowRunCommand } from '../flow/useFlowRun'
import { useIsPhone } from './useIsPhone'

/** Where play stands in one line: the session, the phase, the scene and its Scene Type, the step. */
function standing(campaign: Campaign): string {
  const { flowRun } = campaign
  const parts = [playPosition(campaign)]
  if (flowRun?.status === 'active' && flowRun.progress !== null) {
    parts.push(`Phase: ${flowRun.progress.phase}`)
  }
  if (flowRun?.status === 'active' && flowRun.step !== null) {
    parts.push(`Step: ${flowRun.step.title}`)
  }
  if (flowRun?.status === 'paused') {
    parts.push('Guidance paused')
  }
  return parts.join(' · ')
}

/** Starts the next session; before the first one it asks for characters first, when there are none. */
function StartSession({ campaign }: { campaign: Campaign }) {
  const startSession = useStartSession(campaign.id)
  return (
    <div className="space-y-1">
      <Button
        type="button"
        disabled={startSession.isPending}
        onClick={() => {
          startSession.mutate()
        }}
      >
        Start session {campaign.sessions.length + 1}
      </Button>
      {campaign.characters.length === 0 && (
        <p className="text-sm text-muted-foreground">
          Create your characters first: open the Characters panel on the left.
        </p>
      )}
      {startSession.error && (
        <p role="alert" className="text-sm text-destructive">
          {startSession.error.message}
        </p>
      )}
    </div>
  )
}

/**
 * The status bar (D5): where play stands and every control, as wide as the table and sticky at
 * its top; where play stands and the main actions share one row when there is room, with
 * "Pause guidance" beside "More". The main action is Start session before a session and Continue the scene in one; the
 * session controls (rename, Scene Type, new scene…) sit under "More". On a phone (D10) the bar is
 * compact: the main action and "More", which also holds the guided controls.
 */
export function StatusBar({
  campaign,
  command,
  onContinue,
}: {
  campaign: Campaign
  command: ReturnType<typeof useFlowRunCommand>
  /** Opens the current scene; gets the button that asked, to give the focus back to it. */
  onContinue: (opener: HTMLElement) => void
}) {
  const [more, setMore] = useState(false)
  const phone = useIsPhone()
  const hasSession = campaign.currentSessionNumber !== null

  return (
    <section
      aria-label="Status bar"
      className="sticky top-0 z-20 space-y-3 rounded-xl bg-card p-3 shadow-card ring-1 ring-foreground/10"
    >
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <p className="min-w-0 font-medium break-words max-lg:truncate">{standing(campaign)}</p>
        <div className="flex flex-wrap items-start gap-2">
          {!hasSession && <StartSession campaign={campaign} />}
          {campaign.currentSceneNumber !== null && (
            <Button
              type="button"
              onClick={(event) => {
                onContinue(event.currentTarget)
              }}
            >
              Continue the scene
            </Button>
          )}
          <Button
            type="button"
            variant="outline"
            aria-expanded={more}
            onClick={() => {
              setMore(!more)
            }}
          >
            More
          </Button>
          {campaign.flowRun !== null && !phone && (
            <PauseGuidance flowRun={campaign.flowRun} command={command} />
          )}
        </div>
      </div>
      {campaign.flowRun !== null && (!phone || more) && (
        <GuidedControls
          campaign={campaign}
          flowRun={campaign.flowRun}
          command={command}
          pause={phone}
        />
      )}
      {more && (
        <div className="max-h-[60dvh] overflow-y-auto">
          <SessionControls campaign={campaign} />
        </div>
      )}
    </section>
  )
}
