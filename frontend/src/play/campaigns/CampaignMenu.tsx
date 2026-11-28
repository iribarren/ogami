import { ChevronDown } from 'lucide-react'
import { useState } from 'react'

import { Button } from '@/shared/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/shared/ui/dropdown-menu'

import { CampaignTransferAction } from './CampaignTransferDialog'
import { ReleaseUpgradeAction } from './ReleaseUpgradeDialog'
import { useChangePlayMode, type Campaign, type PlayMode } from './useCampaigns'
import { useLatestReleaseVersion } from './useReleaseUpgrade'

type CampaignDialog = 'upgrade' | 'transfer'

const playModes: { mode: PlayMode; label: string }[] = [
  { mode: 'table', label: 'Table' },
  { mode: 'page', label: 'Page' },
]

const isPlayMode = (value: string): value is PlayMode =>
  playModes.some(({ mode }) => mode === value)

/**
 * The "Campaign" menu (D2 of play-table-rework), in the header of the Table and of the Page: the
 * actions on the whole campaign, and "Play on", which changes the play mode. The current mode is
 * checked; picking it again sends nothing. The view changes once the server has confirmed; until
 * then the items are disabled, so one change is in flight at a time. A refusal shows beside the menu. The dialogs the actions open live beside the menu, not in it, so
 * closing the menu does not close them.
 */
export function CampaignMenu({ campaign }: { campaign: Campaign }) {
  const [dialog, setDialog] = useState<CampaignDialog | null>(null)
  const latestVersion = useLatestReleaseVersion(campaign)
  const changePlayMode = useChangePlayMode(campaign.id)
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
          <DropdownMenuLabel>Play on</DropdownMenuLabel>
          <DropdownMenuRadioGroup
            aria-label="Play on"
            value={campaign.playMode}
            onValueChange={(value) => {
              if (isPlayMode(value) && value !== campaign.playMode && !changePlayMode.isPending) {
                changePlayMode.mutate(value)
              }
            }}
          >
            {playModes.map(({ mode, label }) => (
              <DropdownMenuRadioItem key={mode} value={mode} disabled={changePlayMode.isPending}>
                {label}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
          <DropdownMenuSeparator />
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
      {changePlayMode.error && (
        <p role="alert" className="text-sm text-destructive">
          {changePlayMode.error.message}
        </p>
      )}
      <ReleaseUpgradeAction campaign={campaign} control={control('upgrade')} />
      <CampaignTransferAction campaign={campaign} control={control('transfer')} />
    </>
  )
}
