import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { miniRelease } from '@/shared/print/testRelease'
import type { FakeHandler } from '@/test/fakeApi'
import { renderAppAt, signedInAs } from '@/test/renderApp'

import { heistTrackers, lostMineCampaign, lostMineInNewSession } from '../campaigns/fixtures'
import type { Campaign } from '../campaigns/useCampaigns'
import { atStep, guided, promptStep } from '../flow/fixtures'

const json =
  (body: unknown, status = 200): FakeHandler =>
  () =>
    Response.json(body, { status })

const release = {
  gameSystemKey: 'free-journal',
  version: 2,
  publishedAt: '2026-10-01T12:00:00+00:00',
  content: miniRelease(),
  cardImages: [],
}

function renderTable(campaign: Campaign, handlers: Record<string, FakeHandler> = {}) {
  const path = `/api/campaigns/${campaign.id}`
  return renderAppAt(`/play/campaigns/${campaign.id}/table`, {
    'GET /api/auth/me': signedInAs('SOLO_PLAYER'),
    [`GET ${path}`]: json(campaign),
    [`GET ${path}/release`]: json(release),
    ...handlers,
  })
}

describe('TablePage', () => {
  it('lays the campaign on the mat, with every panel in its column and a way back to the Play page', async () => {
    renderTable({ ...lostMineCampaign, trackers: heistTrackers })

    expect(await screen.findByRole('heading', { name: 'The lost mine' })).toBeInTheDocument()
    const row = screen.getByRole('list', { name: 'This session' })
    expect(within(row).getByText('Into the dark')).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Session 1, 1 scene, top card At the gate' }),
    ).toBeInTheDocument()
    const panels = (column: string) =>
      within(screen.getByRole('complementary', { name: column }))
        .getAllByRole('heading', { level: 2 })
        .map((heading) => heading.textContent)
    expect(panels('Your side')).toEqual(['Deck', 'Characters', 'Trackers'])
    expect(panels('The story and the world')).toEqual([
      'Dice',
      'Oracles',
      'Threads',
      'NPCs',
      'Places',
      'Facts',
    ])
    expect(screen.getByRole('button', { name: 'Open the whole notebook' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Back to the Play page/ })).toHaveAttribute(
      'href',
      `/play/campaigns/${lostMineCampaign.id}`,
    )
  })

  it('shows a campaign between scenes with its earlier sessions as piles', async () => {
    renderTable(lostMineInNewSession)

    expect(await screen.findByText('No session is under way.')).toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: /^Session \d/ })).toHaveLength(2)
  })

  it('says a campaign that is not found is not found', async () => {
    renderTable(lostMineCampaign, {
      [`GET /api/campaigns/${lostMineCampaign.id}`]: json({ error: 'No campaign.' }, 404),
    })

    expect(await screen.findByRole('heading', { name: 'Campaign not found' })).toBeInTheDocument()
  })

  it('says why the release could not be read instead of showing a table without it', async () => {
    renderTable(lostMineCampaign, {
      [`GET /api/campaigns/${lostMineCampaign.id}/release`]: json({ error: 'Broken.' }, 500),
    })

    expect((await screen.findByRole('alert')).textContent).toContain('500')
    expect(screen.queryByRole('list', { name: 'This session' })).not.toBeInTheDocument()
  })

  it.each(['Threads', 'NPCs', 'Places'])(
    'opens the %s panel from its link, even when it was folded',
    async (name) => {
      const column = 'The story and the world'
      const user = userEvent.setup()
      for (const id of ['threads', 'npcs', 'places']) {
        localStorage.setItem(`ogami.playPanel.${id}`, 'closed')
      }
      renderTable(guided(atStep(promptStep)))

      await user.click(await screen.findByRole('button', { name: 'Open scene Into the dark' }))
      const lists = within(await screen.findByRole('navigation', { name: 'Lists' }))
      // Open scene or not, the columns are in the page; a dialog only hides them from the tree.
      const toggle = () =>
        within(screen.getByRole('complementary', { name: column, hidden: true })).getByRole(
          'button',
          { name, hidden: true },
        )
      expect(toggle()).toHaveAttribute('aria-expanded', 'false')

      await user.click(lists.getByRole('button', { name }))

      expect(toggle()).toHaveAttribute('aria-expanded', 'true')
      localStorage.clear()
    },
  )
})
