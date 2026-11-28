import { createFileRoute, redirect } from '@tanstack/react-router'

// The table used to live here; now the campaign's one URL shows it by its play mode (D3). The route
// stays so old links keep working. `$campaignId_` opts out of nesting under the Play page.
export const Route = createFileRoute('/play/campaigns/$campaignId_/table')({
  beforeLoad: ({ params }) => {
    // eslint-disable-next-line @typescript-eslint/only-throw-error -- TanStack Router's redirect is thrown
    throw redirect({
      to: '/play/campaigns/$campaignId',
      params: { campaignId: params.campaignId },
      replace: true,
    })
  },
})
