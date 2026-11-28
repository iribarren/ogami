import { ChevronDown } from 'lucide-react'
import { useState } from 'react'

import { Button } from '@/shared/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/shared/ui/dropdown-menu'
import { TitleMark } from '@/shared/ui/title-mark'

import { CampaignTransferAction } from '../campaigns/CampaignTransferDialog'
import { CreditsNotice } from '../campaigns/CreditsNotice'
import { ReleaseUpgradeAction } from '../campaigns/ReleaseUpgradeDialog'
import { releaseLabel } from '../campaigns/releaseLabel'
import { useLatestReleaseVersion } from '../campaigns/useReleaseUpgrade'
import type { Campaign } from '../campaigns/useCampaigns'

type CampaignDialog = 'upgrade' | 'transfer'

/**
 * The "Campaign" menu: the actions on the whole campaign. The dialogs they open live beside the
 * menu, not in it, so closing the menu does not close them.
 */
function CampaignMenu({ campaign }: { campaign: Campaign }) {
  const [dialog, setDialog] = useState<CampaignDialog | null>(null)
  const latestVersion = useLatestReleaseVersion(campaign)
  const control = (name: CampaignDialog) => ({
    open: dialog === name,
    onOpenChange: (open: boolean) => {
      setDialog(open ? name : null)
    },
  })

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button type="button" variant="outline" size="sm">
            Campaign
            <ChevronDown aria-hidden="true" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          {latestVersion !== null && (
            <DropdownMenuItem
              onSelect={() => {
                setDialog('upgrade')
              }}
            >
              Upgrade to v{latestVersion}
            </DropdownMenuItem>
          )}
          <DropdownMenuItem
            onSelect={() => {
              setDialog('transfer')
            }}
          >
            Continue in a new campaign
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <ReleaseUpgradeAction campaign={campaign} control={control('upgrade')} />
      <CampaignTransferAction campaign={campaign} control={control('transfer')} />
    </>
  )
}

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
