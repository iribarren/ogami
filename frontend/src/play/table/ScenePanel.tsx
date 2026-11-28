import { ArrowLeft, X } from 'lucide-react'
import { useEffect, useRef } from 'react'

import { Badge } from '@/shared/ui/badge'
import { Button } from '@/shared/ui/button'

import type { Campaign } from '../campaigns/useCampaigns'
import { FocusPanel } from '../flow/FocusPanel'
import type { useFlowRunCommand } from '../flow/useFlowRun'
import { useIsPhone } from './useIsPhone'

/** What an overlay or menu leaves in the page while it is open: Escape belongs to it, not to the scene. */
const overlaySelector = '[role="dialog"], [role="alertdialog"], [role="menu"], [role="listbox"]'

/** Where Escape belongs to the field being typed in, not to the scene. */
const editableSelector = 'input, textarea, select, [contenteditable]:not([contenteditable="false"])'

/**
 * Closes the scene on Escape, unless the key goes down in an editable field (the notebook) or
 * inside a dialog or a menu: Radix closes that one first. An overlay merely present elsewhere in
 * the page does not hold the key. The listener is registered in the capture phase, before any
 * overlay's own, so it still sees the overlay the key goes down in.
 */
function useEscapeToClose(onClose: () => void) {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') {
        return
      }
      const { target } = event
      if (
        target instanceof Element &&
        (target.closest(editableSelector) !== null || target.closest(overlaySelector) !== null)
      ) {
        return
      }
      onClose()
    }
    document.addEventListener('keydown', onKeyDown, true)
    return () => {
      document.removeEventListener('keydown', onKeyDown, true)
    }
  }, [onClose])
}

/**
 * The open scene (D6 of play-table-rework): a bigger card lying on the mat in place of its cards,
 * with the mat's colour around it, a primary border and the card shadow. A sticky bar on top holds
 * the way back, the scene's title and Scene Type, the "Now playing" ribbon and a close. Below it is
 * Play's own focus panel, unchanged; the guided controls live in the status bar. The open state
 * belongs to the table, so a command that refreshes the campaign never closes it. On a phone (D10)
 * the card fills the width and its bar says "← Table", with the dock still below.
 */
export function ScenePanel({
  campaign,
  command,
  onClose,
}: {
  campaign: Campaign
  command: ReturnType<typeof useFlowRunCommand>
  onClose: () => void
}) {
  const { flowRun } = campaign
  const scene = campaign.sessions
    .find(({ number }) => number === campaign.currentSessionNumber)
    ?.scenes.find(({ number }) => number === campaign.currentSceneNumber)
  const back = useRef<HTMLButtonElement>(null)
  const phone = useIsPhone()
  useEscapeToClose(onClose)
  useEffect(() => {
    back.current?.focus()
  }, [])

  return (
    <section
      aria-label={scene === undefined ? 'Play' : `Scene: ${scene.title}`}
      className="rounded-2xl border bg-[var(--table-mat)] p-5 max-lg:p-1.5"
    >
      <div className="max-h-[75dvh] min-h-[32rem] overflow-y-auto rounded-xl border-2 border-primary bg-card text-card-foreground shadow-[var(--table-card-shadow)] max-lg:max-h-[calc(100dvh-10rem)]">
        <header className="sticky top-0 z-10 space-y-2 border-b bg-card p-3">
          {/* Controls on one row, the title on its own row below them, so it gets the full width. */}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <Button
              ref={back}
              type="button"
              variant="outline"
              size="sm"
              aria-label="Back to the table"
              onClick={onClose}
            >
              <ArrowLeft aria-hidden="true" />
              {phone ? 'Table' : 'Back to the table'}
            </Button>
            <div className="ml-auto flex flex-wrap items-center gap-x-3 gap-y-1">
              {scene !== undefined && (
                <>
                  {(scene.sceneTypeName ?? scene.sceneType) != null && (
                    <Badge variant="secondary">{scene.sceneTypeName ?? scene.sceneType}</Badge>
                  )}
                  <Badge>Now playing</Badge>
                </>
              )}
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label="Close the scene"
                onClick={onClose}
              >
                <X aria-hidden="true" />
              </Button>
            </div>
          </div>
          <div className="min-w-0">
            {scene !== undefined && (
              <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                Scene {scene.number}
              </p>
            )}
            <h2 className="font-heading text-xl font-semibold break-words">
              {scene === undefined ? 'Play' : scene.title}
            </h2>
          </div>
        </header>
        <div className="space-y-4 p-4">
          {scene === undefined && (
            <p className="text-sm text-muted-foreground">
              No scene is under way. Start the session or pick the next scene here.
            </p>
          )}
          {flowRun === null ? (
            <p className="text-muted-foreground">
              This campaign plays without a guided flow. Write what happens in the journal on the
              Play page.
            </p>
          ) : (
            <FocusPanel campaign={campaign} flowRun={flowRun} command={command} />
          )}
        </div>
      </div>
    </section>
  )
}
