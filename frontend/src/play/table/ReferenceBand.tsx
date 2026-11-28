import { ChevronDown, ChevronUp } from 'lucide-react'
import { useMemo, useState } from 'react'

import { cn } from '@/shared/lib/utils'
import { flowDiagramFromReleaseContent, FlowDiagramView } from '@/shared/flowDiagram'
import type { FlowDiagram } from '@/shared/flowDiagram'
import { Button } from '@/shared/ui/button'

import type { Campaign } from '../campaigns/useCampaigns'
import { FlowIntroduction } from '../flow/FlowIntroduction'
import { useIsPhone } from './useIsPhone'

/** `localStorage` key of the band's open/closed choice for one campaign. */
const referenceStorageKey = (campaignId: string) => `ogami.table.reference.${campaignId}`

/** The player's own choice, or null when none was made (or the storage cannot be read). */
function readChoice(campaignId: string): boolean | null {
  try {
    const stored = localStorage.getItem(referenceStorageKey(campaignId))
    return stored === 'open' ? true : stored === 'closed' ? false : null
  } catch {
    return null
  }
}

function storeChoice(campaignId: string, open: boolean) {
  try {
    localStorage.setItem(referenceStorageKey(campaignId), open ? 'open' : 'closed')
  } catch {
    // Storage can be blocked; the band then keeps its state until the page closes.
  }
}

/** The campaign's Flow as a diagram; an Error says why it cannot be drawn, null that there is no Flow. */
function useFlowDiagram(campaign: Campaign, content: unknown): FlowDiagram | Error | null {
  const { flowKey } = campaign
  return useMemo(() => {
    if (flowKey === null) {
      return null
    }
    try {
      return flowDiagramFromReleaseContent(content, flowKey)
    } catch (error) {
      return error instanceof Error ? error : new Error('The flow cannot be drawn.')
    }
  }, [content, flowKey])
}

/** The diagram with the current phase marked; an unreadable flow says so. */
function Diagram({ campaign, drawn }: { campaign: Campaign; drawn: FlowDiagram | Error }) {
  if (drawn instanceof Error) {
    return (
      <p role="alert" className="text-sm text-destructive">
        The flow map cannot be drawn: {drawn.message}
      </p>
    )
  }
  const phaseKey = currentPhaseKey(campaign)
  return (
    <FlowDiagramView
      diagram={drawn}
      selectedId={phaseKey === undefined ? undefined : `phase:${phaseKey}`}
      className="max-h-96 max-w-full overflow-auto"
    />
  )
}

const currentPhaseKey = ({ flowRun }: Campaign) =>
  flowRun?.status === 'active' ? flowRun.progress?.phaseKey : undefined

/** The phases as one line of steps, the current one marked. */
function PhaseSteps({ campaign, drawn }: { campaign: Campaign; drawn: FlowDiagram | Error }) {
  if (drawn instanceof Error) {
    return <span className="text-sm text-muted-foreground">The flow cannot be drawn.</span>
  }
  const current = currentPhaseKey(campaign)
  return (
    <ol aria-label="Phases" className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-sm">
      {drawn.phases.map((phase, index) => (
        <li
          key={phase.key}
          aria-current={phase.key === current ? 'step' : undefined}
          className={cn(
            'flex items-center gap-2',
            phase.key === current ? 'font-semibold text-primary' : 'text-muted-foreground',
          )}
        >
          {index > 0 && <span aria-hidden="true">›</span>}
          {phase.name}
        </li>
      ))}
    </ol>
  )
}

/**
 * The reference band (D4): "How this flow works" and the flow map side by side, full width under
 * the header. Open before the first session and folded to one line of phases after; the player's
 * own choice is remembered per campaign. Nothing for a campaign without a Flow. On a phone (D10) it
 * is always the one line, without the button: there is no room for the diagram.
 */
export function ReferenceBand(props: { campaign: Campaign; content: unknown }) {
  // Keyed by campaign: the remembered choice is read again when the campaign changes.
  return <Band key={props.campaign.id} {...props} />
}

function Band({ campaign, content }: { campaign: Campaign; content: unknown }) {
  const drawn = useFlowDiagram(campaign, content)
  const [choice, setChoice] = useState(() => readChoice(campaign.id))
  const phone = useIsPhone()
  if (drawn === null) {
    return null
  }
  const open = !phone && (choice ?? campaign.sessions.length === 0)
  const toggle = () => {
    setChoice(!open)
    storeChoice(campaign.id, !open)
  }

  if (!open) {
    return (
      <section
        aria-label="Reference"
        className="flex items-center justify-between gap-3 rounded-xl bg-card/80 px-3 py-2 ring-1 ring-foreground/10"
      >
        <PhaseSteps campaign={campaign} drawn={drawn} />
        {!phone && (
          <Button type="button" variant="ghost" size="sm" aria-expanded={false} onClick={toggle}>
            Show the reference
            <ChevronDown aria-hidden="true" />
          </Button>
        )}
      </section>
    )
  }
  return (
    <section
      aria-label="Reference"
      className="space-y-3 rounded-xl bg-card/80 p-3 ring-1 ring-foreground/10"
    >
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-heading text-panel-title">Reference</h2>
        <Button type="button" variant="ghost" size="sm" aria-expanded onClick={toggle}>
          Hide the reference
          <ChevronUp aria-hidden="true" />
        </Button>
      </div>
      <div className="grid items-start gap-3 md:grid-cols-2">
        <FlowIntroduction campaign={campaign} />
        <div aria-label="Flow map" role="group" className="min-w-0">
          <Diagram campaign={campaign} drawn={drawn} />
        </div>
      </div>
    </section>
  )
}
