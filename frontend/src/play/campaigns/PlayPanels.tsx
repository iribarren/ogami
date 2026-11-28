import { Eye, HeartPulse, MapPin, Route, ScrollText, UserRound, Users } from 'lucide-react'

import { CharactersPanel } from '../characters/CharactersPanel'
import { FactsPanel } from '../facts/FactsPanel'
import { ListPanel } from '../lists/ListPanel'
import { OraclePanel } from '../oracles/OraclePanel'
import { TrackersPanel } from '../trackers/TrackersPanel'
import { visibleTrackers } from '../trackers/useTrackers'
import { PlayPanel } from './PlayPanel'
import type { Campaign } from './useCampaigns'

/*
 * The Play tools as panels: one place for their title, help and count, used by the Play page's
 * sidebar and by the table's columns, so both show the same tools the same way.
 */

/** The items still open: a closed one is out of the way in its panel, so it is out of the badge too. */
function openCount(items: { status: 'open' | 'closed' }[]) {
  return items.filter(({ status }) => status === 'open').length
}

/** Nothing for a campaign without Trackers. */
export function TrackersPlayPanel({ campaign }: { campaign: Campaign }) {
  const trackers = visibleTrackers(campaign)
  if (trackers.length === 0) {
    return null
  }
  return (
    <PlayPanel
      id="trackers"
      title="Trackers"
      icon={<HeartPulse />}
      count={trackers.length}
      help="Counters and clocks the flow reads to decide what happens next."
    >
      <TrackersPanel campaign={campaign} />
    </PlayPanel>
  )
}

export function FactsPlayPanel({ campaign }: { campaign: Campaign }) {
  return (
    <PlayPanel
      id="facts"
      title="Facts"
      icon={<ScrollText />}
      count={campaign.facts.length}
      help="What the story has settled. The flow asks for some; refill one when play changes it."
    >
      <FactsPanel campaign={campaign} />
    </PlayPanel>
  )
}

export function ThreadsPlayPanel({ campaign }: { campaign: Campaign }) {
  return (
    <PlayPanel
      id="threads"
      title="Threads"
      icon={<Route />}
      count={openCount(campaign.threads)}
      help="The open questions and goals your story follows. Add one when something needs resolving, such as a mystery, a promise or a rival, and close it when it is settled."
    >
      <ListPanel campaign={campaign} kind="thread" />
    </PlayPanel>
  )
}

export function PlacesPlayPanel({ campaign }: { campaign: Campaign }) {
  return (
    <PlayPanel
      id="places"
      title="Places"
      icon={<MapPin />}
      count={openCount(campaign.places)}
      help="The towns, sites and rooms your story visits. Add one when the party finds it, and close it when it is cleared or lost."
    >
      <ListPanel campaign={campaign} kind="place" />
    </PlayPanel>
  )
}

export function NpcsPlayPanel({ campaign }: { campaign: Campaign }) {
  return (
    <PlayPanel
      id="npcs"
      title="NPCs"
      icon={<Users />}
      count={openCount(campaign.npcs)}
      help="The people met in play. Add them as they appear; the flow adds some too."
    >
      <ListPanel campaign={campaign} kind="npc" />
    </PlayPanel>
  )
}

export function CharactersPlayPanel({ campaign }: { campaign: Campaign }) {
  return (
    <PlayPanel
      id="characters"
      title="Characters"
      icon={<UserRound />}
      count={campaign.characters.length}
      help="Your characters and their sheets. Open one to read or edit it."
    >
      <CharactersPanel campaign={campaign} />
    </PlayPanel>
  )
}

/** The oracles, asked in the current scene's context; written in the journal. */
export function OraclesPlayPanel({ campaign }: { campaign: Campaign }) {
  const scene = campaign.sessions
    .find(({ number }) => number === campaign.currentSessionNumber)
    ?.scenes.find(({ number }) => number === campaign.currentSceneNumber)
  const flow = campaign.flows.find(({ key }) => key === campaign.flowKey)

  return (
    <PlayPanel
      id="oracles"
      frame
      title="Oracles"
      icon={<Eye />}
      help="Ask a yes/no question or roll a table when you need ideas. The result is yours to interpret."
    >
      <OraclePanel
        campaignId={campaign.id}
        tables={campaign.oracleTables}
        likelihoodOracles={campaign.likelihoodOracles}
        sceneOracleKeys={campaign.sceneTypes.find(({ key }) => key === scene?.sceneType)?.oracles}
        flow={
          flow === undefined || campaign.flowRun?.status !== 'active'
            ? null
            : { name: flow.name, oracleKeys: flow.oracles }
        }
        disabled={campaign.currentSceneNumber === null}
      />
    </PlayPanel>
  )
}
