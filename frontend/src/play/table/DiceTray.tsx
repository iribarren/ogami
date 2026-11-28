import type { Campaign } from '../campaigns/useCampaigns'
import { CampaignDice } from '../campaigns/CampaignDice'
import { useJournal } from '../journal/useJournal'
import { LatestRollView } from './LatestRollView'
import { latestRoll } from './latestRoll'

/** The roller and the latest roll. */
function TrayContent({ campaign }: { campaign: Campaign }) {
  const journal = useJournal(campaign.id)
  // As the Play page's dice panel: a roll is recorded in a scene, so none is thrown without one.
  const disabled = campaign.currentSceneNumber === null

  return (
    <div className="space-y-3 text-left text-sm">
      <CampaignDice campaignId={campaign.id} disabled={disabled} />
      {disabled && (
        <p className="text-muted-foreground">
          Start a scene to throw dice: a roll is written in the journal.
        </p>
      )}
      {journal.status === 'error' ? (
        <p role="alert" className="text-destructive">
          {journal.error.message}
        </p>
      ) : (
        <LatestRollView roll={latestRoll(journal.data ?? [])} />
      )}
    </div>
  )
}

/**
 * The dice tray (D6 of play-tabletop): free rolls recorded in the journal, and the latest roll, a
 * step's check included, as dice on the table. It lies open in a Play panel of the right column.
 */
export function DiceTray({ campaign }: { campaign: Campaign }) {
  return <TrayContent campaign={campaign} />
}
