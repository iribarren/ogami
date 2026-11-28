import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { miniRelease } from '@/shared/print/testRelease'
import type { FakeHandler } from '@/test/fakeApi'
import { renderAppAt, signedInAs } from '@/test/renderApp'

import { lostMineCampaign } from './fixtures'
import type { Campaign } from './useCampaigns'

const release = {
  gameSystemKey: 'free-journal',
  version: 2,
  publishedAt: '2026-10-01T12:00:00+00:00',
  content: miniRelease(),
  cardImages: [],
}

const path = `/api/campaigns/${lostMineCampaign.id}`
const inMode = (playMode: Campaign['playMode']): Campaign => ({ ...lostMineCampaign, playMode })

/**
 * The campaign at `url`, which the server holds in `initial`'s play mode until a PUT changes it.
 * `put` answers the play-mode request; `puts` collects the bodies it was sent.
 */
function renderCampaign(
  initial: Campaign,
  { url = `/play/campaigns/${lostMineCampaign.id}`, put }: { url?: string; put?: FakeHandler } = {},
) {
  let current = initial
  const puts: unknown[] = []
  const rendered = renderAppAt(url, {
    'GET /api/auth/me': signedInAs('SOLO_PLAYER'),
    [`GET ${path}`]: () => Response.json(current),
    [`GET ${path}/release`]: () => Response.json(release),
    [`GET ${path}/journal`]: () => Response.json([]),
    'GET /api/play/game-systems': () => Response.json([]),
    [`PUT ${path}/play-mode`]:
      put ??
      (async (request) => {
        const body = (await request.json()) as { playMode: Campaign['playMode'] }
        puts.push(body)
        current = { ...current, playMode: body.playMode }
        return Response.json(current)
      }),
  })
  return { ...rendered, puts }
}

const onTheTable = () => screen.findByRole('complementary', { name: 'Your side' })
const onThePage = () => screen.findByRole('complementary', { name: 'Play tools' })

async function openMenu(user: ReturnType<typeof userEvent.setup>) {
  await user.click(await screen.findByRole('button', { name: 'Campaign' }))
  return within(await screen.findByRole('menu'))
}

describe('a campaign by its play mode', () => {
  it('opens a table campaign as the table', async () => {
    renderCampaign(inMode('table'))

    expect(await onTheTable()).toBeInTheDocument()
    expect(screen.queryByRole('complementary', { name: 'Play tools' })).not.toBeInTheDocument()
  })

  it('opens a page campaign, such as every legacy one, as the Page', async () => {
    renderCampaign(inMode('page'))

    expect(await onThePage()).toBeInTheDocument()
    expect(screen.queryByRole('complementary', { name: 'Your side' })).not.toBeInTheDocument()
  })

  it('says a campaign that is not found is not found, in either mode', async () => {
    renderAppAt(`/play/campaigns/${lostMineCampaign.id}`, {
      'GET /api/auth/me': signedInAs('SOLO_PLAYER'),
      [`GET ${path}`]: () => Response.json({ error: 'No campaign.' }, { status: 404 }),
    })

    expect(await screen.findByRole('heading', { name: 'Campaign not found' })).toBeInTheDocument()
  })

  it.each([
    ['table', onTheTable],
    ['page', onThePage],
  ] as const)(
    'redirects the old /table link of a %s campaign to its one URL',
    async (mode, view) => {
      const { router } = renderCampaign(inMode(mode), {
        url: `/play/campaigns/${lostMineCampaign.id}/table`,
      })

      expect(await view()).toBeInTheDocument()
      expect(router.state.location.pathname).toBe(`/play/campaigns/${lostMineCampaign.id}`)
    },
  )
})

describe('the Campaign menu', () => {
  it.each([
    ['table', 'Table', 'Page'],
    ['page', 'Page', 'Table'],
  ] as const)('marks the current mode of a %s campaign', async (mode, current, other) => {
    renderCampaign(inMode(mode))

    const menu = await openMenu(userEvent.setup())

    expect(menu.getByRole('menuitemradio', { name: current })).toBeChecked()
    expect(menu.getByRole('menuitemradio', { name: other })).not.toBeChecked()
  })

  it('switches a page campaign to the table once the server has confirmed it', async () => {
    const user = userEvent.setup()
    const { puts } = renderCampaign(inMode('page'))
    await onThePage()

    await user.click((await openMenu(user)).getByRole('menuitemradio', { name: 'Table' }))

    expect(await onTheTable()).toBeInTheDocument()
    expect(puts).toEqual([{ playMode: 'table' }])
    expect(screen.queryByRole('complementary', { name: 'Play tools' })).not.toBeInTheDocument()
    // And back: the menu of the table holds the same choice.
    await user.click((await openMenu(user)).getByRole('menuitemradio', { name: 'Page' }))
    expect(await onThePage()).toBeInTheDocument()
    expect(puts).toEqual([{ playMode: 'table' }, { playMode: 'page' }])
  })

  it('sends nothing when the current mode is picked again', async () => {
    const user = userEvent.setup()
    const { puts, fakeApi } = renderCampaign(inMode('page'))
    await onThePage()

    await user.click((await openMenu(user)).getByRole('menuitemradio', { name: 'Page' }))

    await waitFor(() => {
      expect(screen.queryByRole('menu')).not.toBeInTheDocument()
    })
    expect(puts).toEqual([])
    expect(fakeApi.requests).not.toContain(`PUT ${path}/play-mode`)
  })

  describe('while a change is pending', () => {
    /** A PUT that hangs until `answer()`, which confirms the mode the request asked for. */
    function hangingPut(initial: Campaign) {
      const puts: unknown[] = []
      let release: () => void = () => undefined
      const gate = new Promise<void>((resolve) => {
        release = resolve
      })
      const put: FakeHandler = async (request) => {
        const body = (await request.json()) as { playMode: Campaign['playMode'] }
        puts.push(body)
        await gate
        return Response.json({ ...initial, playMode: body.playMode })
      }
      return { put, puts, answer: release }
    }

    it('keeps the view and disables the "Play on" items', async () => {
      const user = userEvent.setup()
      const { put, puts } = hangingPut(inMode('page'))
      renderCampaign(inMode('page'), { put })
      await onThePage()

      await user.click((await openMenu(user)).getByRole('menuitemradio', { name: 'Table' }))
      await waitFor(() => {
        expect(puts).toHaveLength(1)
      })
      const menu = await openMenu(user)

      expect(menu.getByRole('menuitemradio', { name: 'Table' })).toHaveAttribute(
        'aria-disabled',
        'true',
      )
      expect(menu.getByRole('menuitemradio', { name: 'Page' })).toHaveAttribute(
        'aria-disabled',
        'true',
      )
      expect(menu.getByRole('menuitemradio', { name: 'Page' })).toBeChecked()
      await user.keyboard('{Escape}')
      expect(await onThePage()).toBeInTheDocument()
      expect(screen.queryByRole('complementary', { name: 'Your side' })).not.toBeInTheDocument()
    })

    it('sends no second request when the other mode is picked again', async () => {
      const user = userEvent.setup()
      const { put, puts } = hangingPut(inMode('page'))
      renderCampaign(inMode('page'), { put })
      await onThePage()

      await user.click((await openMenu(user)).getByRole('menuitemradio', { name: 'Table' }))
      await waitFor(() => {
        expect(puts).toHaveLength(1)
      })
      await user.click((await openMenu(user)).getByRole('menuitemradio', { name: 'Table' }))

      expect(puts).toEqual([{ playMode: 'table' }])
    })

    it('switches the view once the server has answered, and the items work again', async () => {
      const user = userEvent.setup()
      const { put, puts, answer } = hangingPut(inMode('page'))
      renderCampaign(inMode('page'), { put })
      await onThePage()

      await user.click((await openMenu(user)).getByRole('menuitemradio', { name: 'Table' }))
      await waitFor(() => {
        expect(puts).toHaveLength(1)
      })
      answer()

      expect(await onTheTable()).toBeInTheDocument()
      const menu = await openMenu(user)
      expect(menu.getByRole('menuitemradio', { name: 'Page' })).not.toHaveAttribute('aria-disabled')
    })
  })

  it('keeps the view and shows the refusal when the server does not change the mode', async () => {
    const user = userEvent.setup()
    renderCampaign(inMode('page'), {
      put: () => Response.json({ error: 'Unknown play mode.' }, { status: 422 }),
    })
    await onThePage()

    await user.click((await openMenu(user)).getByRole('menuitemradio', { name: 'Table' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Unknown play mode.')
    expect(await onThePage()).toBeInTheDocument()
    expect(screen.queryByRole('complementary', { name: 'Your side' })).not.toBeInTheDocument()
  })
})
