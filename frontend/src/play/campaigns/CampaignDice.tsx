import { DiceRoller } from '../dice/DiceRoller'
import { useRecordRoll } from '../journal/useJournal'

/** The dice roller, recording every roll in the journal. */
export function CampaignDice({ campaignId, disabled }: { campaignId: string; disabled: boolean }) {
  const recordRoll = useRecordRoll(campaignId)
  return (
    <DiceRoller
      onRoll={(expression) => {
        recordRoll.mutate({ expression })
      }}
      pending={recordRoll.isPending}
      error={recordRoll.error}
      disabled={disabled}
    />
  )
}
