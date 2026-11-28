import { TablePage } from '../table/TablePage'
import { CampaignPage } from './CampaignPage'
import { useCampaign } from './useCampaigns'

/**
 * `/play/campaigns/$campaignId` (D3 of play-table-rework): one URL for the campaign, shown as the
 * Table or as the Page by its play mode. Both read the same campaign query, so the fetch is shared.
 * While the campaign loads, and when it fails with nothing to show, the Page's own states say so
 * (they are the Table's too); a campaign that has not said it is a table opens as the Page.
 */
export function CampaignByPlayMode({ campaignId }: { campaignId: string }) {
  const campaign = useCampaign(campaignId)

  return campaign.data?.playMode === 'table' ? (
    <TablePage campaignId={campaignId} />
  ) : (
    <CampaignPage campaignId={campaignId} />
  )
}
