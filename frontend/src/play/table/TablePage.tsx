import { Link } from '@tanstack/react-router'
import { Dices, Layers } from 'lucide-react'
import { useCallback, useRef, useState } from 'react'

import { useCampaignTheme } from '@/shared/theme/useCampaignTheme'

import { CloseSheetsAtTop } from '../characters/CharacterSheetDialog'
import { openList } from '../campaigns/openPlayPanel'
import { PlayPanel } from '../campaigns/PlayPanel'
import {
  CharactersPlayPanel,
  FactsPlayPanel,
  NpcsPlayPanel,
  OraclesPlayPanel,
  PlacesPlayPanel,
  ThreadsPlayPanel,
  TrackersPlayPanel,
} from '../campaigns/PlayPanels'
import { CampaignError, useCampaign, type Campaign } from '../campaigns/useCampaigns'
import { OpenListProvider } from '../lists/ListLinks'
import { useCampaignRelease, type CampaignRelease } from '../campaigns/useCampaignRelease'
import { useFlowRunCommand } from '../flow/useFlowRun'
import { Deck } from './Deck'
import { DiceTray } from './DiceTray'
import { Mat } from './Mat'
import { matOf } from './mat'
import { Notebook } from './Notebook'
import { ReferenceBand } from './ReferenceBand'
import { ScenePanel } from './ScenePanel'
import { StatusBar } from './StatusBar'
import { TableHeader } from './TableHeader'
import { TableDock } from './TableDock'
import { TableLayout } from './TableLayout'
import { useIsPhone } from './useIsPhone'
import { useReturnFocus } from './useReturnFocus'

/**
 * `/play/campaigns/$campaignId/table`: the campaign as a table (ADR 0054). It reads the same
 * campaign query as the Play page, so both show the same FlowRun. An unknown campaign, or someone
 * else's, is not found.
 */
export function TablePage({ campaignId }: { campaignId: string }) {
  const campaign = useCampaign(campaignId)
  const release = useCampaignRelease(campaignId)

  return (
    <div className="space-y-4">
      <Link
        to="/play/campaigns/$campaignId"
        params={{ campaignId }}
        className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
      >
        <span aria-hidden="true">← </span>Back to the Play page
      </Link>
      <TableState campaign={campaign} release={release} />
    </div>
  )
}

/** One state at a time, as on the Play page: a failed refetch shows the failure, not stale data. */
function TableState({
  campaign,
  release,
}: {
  campaign: ReturnType<typeof useCampaign>
  release: ReturnType<typeof useCampaignRelease>
}) {
  if (campaign.status === 'error') {
    return campaign.error instanceof CampaignError && campaign.error.status === 404 ? (
      <section className="space-y-3">
        <h1 className="font-heading text-page-title">Campaign not found</h1>
        <p className="text-muted-foreground">
          This campaign does not exist, or it is not one of yours.
        </p>
      </section>
    ) : (
      <p role="alert" className="text-sm text-destructive">
        {campaign.error.message}
      </p>
    )
  }
  if (release.status === 'error') {
    return (
      <p role="alert" className="text-sm text-destructive">
        {release.error.message}
      </p>
    )
  }
  if (campaign.status === 'pending' || release.status === 'pending') {
    return <p className="text-muted-foreground">Loading the table…</p>
  }
  return <Table key={campaign.data.id} campaign={campaign.data} release={release.data} />
}

function Table({ campaign, release }: { campaign: Campaign; release: CampaignRelease }) {
  // The whole viewport belongs to the campaign, so the release's Theme covers the header too.
  useCampaignTheme(campaign.pinnedRelease.theme)
  // One command state for the deck and the open scene, as the Play page shares it.
  const command = useFlowRunCommand(campaign.id)
  // Kept here, not in the scene: a campaign refetch after a command must not close it.
  const [sceneOpen, setSceneOpen] = useState(false)
  const opener = useRef<HTMLElement | null>(null)
  const closeScene = useCallback(() => {
    setSceneOpen(false)
  }, [])
  useReturnFocus(sceneOpen, opener)

  // Each panel is rendered once: in the columns of a wide table, or in the dock's sheets on a
  // phone. A second copy would keep its own state and could drift from the first.
  const phone = useIsPhone()
  const panels = {
    deck: (
      <PlayPanel id="deck" title="Deck" icon={<Layers />}>
        <Deck campaign={campaign} command={command} backImage={release.images.cardBack} />
      </PlayPanel>
    ),
    characters: <CharactersPlayPanel campaign={campaign} />,
    trackers: <TrackersPlayPanel campaign={campaign} />,
    dice: (
      <PlayPanel id="dice" frame title="Dice" icon={<Dices />}>
        <DiceTray campaign={campaign} />
      </PlayPanel>
    ),
    oracles: <OraclesPlayPanel campaign={campaign} />,
    threads: <ThreadsPlayPanel campaign={campaign} />,
    npcs: <NpcsPlayPanel campaign={campaign} />,
    places: <PlacesPlayPanel campaign={campaign} />,
    facts: <FactsPlayPanel campaign={campaign} />,
  }

  return (
    <OpenListProvider value={openList}>
      <CloseSheetsAtTop value>
        <TableHeader campaign={campaign} />
        <TableLayout
          reference={<ReferenceBand campaign={campaign} content={release.content} />}
          status={
            <StatusBar
              campaign={campaign}
              command={command}
              onContinue={(button) => {
                opener.current = button
                setSceneOpen(true)
              }}
            />
          }
          mat={
            sceneOpen ? (
              <ScenePanel campaign={campaign} command={command} onClose={closeScene} />
            ) : (
              <Mat
                mat={matOf(campaign)}
                onOpenScene={(card) => {
                  opener.current = card
                  setSceneOpen(true)
                }}
              />
            )
          }
          notebook={<Notebook campaign={campaign} />}
          left={
            phone ? null : (
              <>
                {panels.deck}
                {panels.characters}
                {panels.trackers}
              </>
            )
          }
          right={
            phone ? null : (
              <>
                {panels.dice}
                {panels.oracles}
                {panels.threads}
                {panels.npcs}
                {panels.places}
                {panels.facts}
              </>
            )
          }
        />
        {phone && (
          <TableDock
            sheets={{
              deck: panels.deck,
              party: (
                <>
                  {panels.characters}
                  {panels.trackers}
                </>
              ),
              dice: panels.dice,
              oracles: panels.oracles,
              story: (
                <>
                  {panels.threads}
                  {panels.npcs}
                  {panels.places}
                  {panels.facts}
                </>
              ),
            }}
          />
        )}
      </CloseSheetsAtTop>
    </OpenListProvider>
  )
}
