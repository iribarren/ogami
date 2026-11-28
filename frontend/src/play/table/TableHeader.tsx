import { TitleMark } from '@/shared/ui/title-mark'

import { CampaignMenu } from '../campaigns/CampaignMenu'
import { CreditsNotice } from '../campaigns/CreditsNotice'
import { releaseLabel } from '../campaigns/releaseLabel'
import type { Campaign } from '../campaigns/useCampaigns'

/** The table's header: the campaign, its release and the Campaign menu. */
export function TableHeader({ campaign }: { campaign: Campaign }) {
  return (
    <header className="space-y-1">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <TitleMark name={campaign.name} />
        <h1 className="min-w-0 font-heading text-page-title break-words">{campaign.name}</h1>
        <CampaignMenu campaign={campaign} />
      </div>
      <p className="text-muted-foreground">
        {releaseLabel(campaign.pinnedRelease.gameSystemName, campaign.pinnedRelease.version)}
      </p>
      <CreditsNotice credits={campaign.pinnedRelease.credits} />
    </header>
  )
}
