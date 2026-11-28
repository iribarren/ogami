import { createFileRoute } from '@tanstack/react-router'

import { CampaignByPlayMode } from '@/play/campaigns/CampaignByPlayMode'

export const Route = createFileRoute('/play/campaigns/$campaignId')({
  staticData: { layout: 'wide' },
  component: CampaignRoute,
})

function CampaignRoute() {
  const { campaignId } = Route.useParams()
  return <CampaignByPlayMode campaignId={campaignId} />
}
