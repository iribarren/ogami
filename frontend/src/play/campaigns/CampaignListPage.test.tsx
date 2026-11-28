import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import type { FakeHandler } from '@/test/fakeApi'
import { renderAppAt, signedInAs } from '@/test/renderApp'

import {
  fanPreset,
  freeJournal,
  heist,
  lostMine,
  mythicStyle,
  newCampaign,
  sunkenTemple,
} from './fixtures'

const soloPlayer = signedInAs('SOLO_PLAYER')

function json(body: unknown, status = 200): FakeHandler {
  return () => Response.json(body, { status })
}

function campaignList() {
  return screen.getByRole('region', { name: 'Your campaigns' })
}

function newCampaignSection() {
  return screen.getByRole('region', { name: 'New campaign' })
}

function newCampaignForm() {
  return screen.getByRole('form', { name: 'New campaign' })
}

describe('the Play campaign list', () => {
  it('lists my campaigns with their GameSystem release and creation date, each linking to it', async () => {
    renderAppAt('/play', {
      'GET /api/auth/me': soloPlayer,
      'GET /api/campaigns': json([lostMine, sunkenTemple]),
      'GET /api/play/game-systems': json([freeJournal, mythicStyle]),
    })

    expect(await screen.findByRole('heading', { level: 1, name: 'Play' })).toBeInTheDocument()
    const items = await within(campaignList()).findAllByRole('listitem')
    expect(items).toHaveLength(2)
    expect(items[0]).toHaveTextContent('The lost mine')
    expect(items[0]).toHaveTextContent('Free journal v2')
    expect(items[0]).toHaveTextContent('Created 5 Oct 2026')
    expect(items[1]).toHaveTextContent('Mythic style v1')
    expect(within(campaignList()).getByRole('link', { name: 'The lost mine' })).toHaveAttribute(
      'href',
      `/play/campaigns/${lostMine.id}`,
    )
  })

  it('puts the form to start a campaign before my campaigns', async () => {
    renderAppAt('/play', {
      'GET /api/auth/me': soloPlayer,
      'GET /api/campaigns': json([lostMine]),
      'GET /api/play/game-systems': json([freeJournal]),
    })

    await within(await screen.findByRole('region', { name: 'Your campaigns' })).findAllByRole(
      'listitem',
    )
    expect(
      newCampaignSection().compareDocumentPosition(campaignList()) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy()
  })

  it('says when I have no campaign yet', async () => {
    renderAppAt('/play', {
      'GET /api/auth/me': soloPlayer,
      'GET /api/campaigns': json([]),
      'GET /api/play/game-systems': json([freeJournal]),
    })

    expect(
      await within(await screen.findByRole('region', { name: 'Your campaigns' })).findByText(
        'You have no campaigns yet. Create one above to start playing.',
      ),
    ).toBeInTheDocument()
  })

  it('shows why the campaigns could not be loaded', async () => {
    renderAppAt('/play', {
      'GET /api/auth/me': soloPlayer,
      'GET /api/campaigns': () => new Response('Oops', { status: 500 }),
      'GET /api/play/game-systems': json([freeJournal]),
    })

    expect(
      await within(await screen.findByRole('region', { name: 'Your campaigns' })).findByRole(
        'alert',
        {},
        { timeout: 3000 },
      ),
    ).toHaveTextContent('Loading your campaigns failed with HTTP 500.')
  })

  it('creates a campaign from the chosen GameSystem and opens it', async () => {
    const sent: unknown[] = []
    const created = newCampaign('The haunted keep', mythicStyle)
    let campaigns = [lostMine]
    const { router, fakeApi } = renderAppAt('/play', {
      'GET /api/auth/me': soloPlayer,
      'GET /api/campaigns': () => Response.json(campaigns),
      'GET /api/play/game-systems': json([freeJournal, mythicStyle]),
      'POST /api/campaigns': async (request) => {
        sent.push(await request.json())
        campaigns = [{ ...lostMine, id: created.id, name: created.name }, ...campaigns]
        return Response.json(created, { status: 201 })
      },
      [`GET /api/campaigns/${created.id}`]: json(created),
    })
    const user = userEvent.setup()

    const form = await screen.findByRole('form', { name: 'New campaign' })
    await within(form).findByRole('option', { name: 'Mythic style v1' })
    await user.type(within(form).getByLabelText('Campaign name'), '  The haunted keep ')
    await user.selectOptions(within(form).getByLabelText('Game system'), 'Mythic style v1')
    await user.click(within(form).getByRole('button', { name: 'Create campaign' }))

    expect(
      await screen.findByRole('heading', { level: 1, name: 'The haunted keep' }),
    ).toBeInTheDocument()
    expect(sent).toEqual([
      { name: '  The haunted keep ', gameSystemKey: 'mythic-style', playMode: 'table' },
    ])
    expect(router.state.location.pathname).toBe(`/play/campaigns/${created.id}`)
    // The list is refetched, so going back shows the new campaign.
    await waitFor(() => {
      expect(fakeApi.requests.filter((r) => r === 'GET /api/campaigns')).toHaveLength(2)
    })
  })

  it('starts on the first GameSystem and keeps the button disabled until a name is typed', async () => {
    renderAppAt('/play', {
      'GET /api/auth/me': soloPlayer,
      'GET /api/campaigns': json([]),
      'GET /api/play/game-systems': json([freeJournal, mythicStyle]),
    })
    const user = userEvent.setup()

    const form = await screen.findByRole('form', { name: 'New campaign' })
    await within(form).findByRole('option', { name: 'Free journal v2' })
    expect(within(form).getByLabelText('Game system')).toHaveDisplayValue('Free journal v2')
    const create = within(form).getByRole('button', { name: 'Create campaign' })
    expect(create).toBeDisabled()
    await user.type(within(form).getByLabelText('Campaign name'), '   ')
    expect(create).toBeDisabled()
    await user.type(within(form).getByLabelText('Campaign name'), 'A')
    expect(create).toBeEnabled()
    expect(within(form).getByLabelText('Campaign name')).toHaveAttribute('maxLength', '100')
  })

  it('disables the button while the campaign is being created', async () => {
    let answer: (response: Response) => void = () => undefined
    renderAppAt('/play', {
      'GET /api/auth/me': soloPlayer,
      'GET /api/campaigns': json([]),
      'GET /api/play/game-systems': json([freeJournal]),
      'POST /api/campaigns': () =>
        new Promise<Response>((resolve) => {
          answer = resolve
        }),
    })
    const user = userEvent.setup()

    const form = await screen.findByRole('form', { name: 'New campaign' })
    await within(form).findByRole('option', { name: 'Free journal v2' })
    await user.type(within(form).getByLabelText('Campaign name'), 'The lost mine')
    await user.click(within(form).getByRole('button', { name: 'Create campaign' }))

    expect(within(form).getByRole('button', { name: 'Create campaign' })).toBeDisabled()
    answer(Response.json({ error: 'Busy.' }, { status: 409 }))
    expect(await within(form).findByRole('alert')).toHaveTextContent('Busy.')
    expect(within(form).getByRole('button', { name: 'Create campaign' })).toBeEnabled()
  })

  it('shows the API message when the campaign is refused, and stays on the list', async () => {
    const { router } = renderAppAt('/play', {
      'GET /api/auth/me': soloPlayer,
      'GET /api/campaigns': json([]),
      'GET /api/play/game-systems': json([freeJournal]),
      'POST /api/campaigns': json(
        { error: 'A campaign name must be at most 100 characters, got 101.' },
        422,
      ),
    })
    const user = userEvent.setup()

    const form = await screen.findByRole('form', { name: 'New campaign' })
    await within(form).findByRole('option', { name: 'Free journal v2' })
    await user.type(within(form).getByLabelText('Campaign name'), 'The lost mine')
    await user.click(within(form).getByRole('button', { name: 'Create campaign' }))

    expect(await within(newCampaignForm()).findByRole('alert')).toHaveTextContent(
      'A campaign name must be at most 100 characters, got 101.',
    )
    expect(router.state.location.pathname).toBe('/play')
  })

  it('shows a generic message when creating fails unexpectedly', async () => {
    renderAppAt('/play', {
      'GET /api/auth/me': soloPlayer,
      'GET /api/campaigns': json([]),
      'GET /api/play/game-systems': json([freeJournal]),
      'POST /api/campaigns': () => new Response('Oops', { status: 500 }),
    })
    const user = userEvent.setup()

    const form = await screen.findByRole('form', { name: 'New campaign' })
    await within(form).findByRole('option', { name: 'Free journal v2' })
    await user.type(within(form).getByLabelText('Campaign name'), 'The lost mine')
    await user.click(within(form).getByRole('button', { name: 'Create campaign' }))

    expect(await within(form).findByRole('alert')).toHaveTextContent(
      'Creating the campaign failed with HTTP 500.',
    )
  })

  it('explains that no GameSystem is published when the catalog is empty', async () => {
    renderAppAt('/play', {
      'GET /api/auth/me': soloPlayer,
      'GET /api/campaigns': json([]),
      'GET /api/play/game-systems': json([]),
    })

    const section = await screen.findByRole('region', { name: 'New campaign' })
    expect(
      await within(section).findByText(
        'No game system is published yet, so there is nothing to start a campaign from.',
      ),
    ).toBeInTheDocument()
    expect(screen.queryByRole('form', { name: 'New campaign' })).not.toBeInTheDocument()
  })

  describe('choosing a Flow', () => {
    async function openForm(posted: unknown[] = []) {
      const created = newCampaign('The vault', heist)
      renderAppAt('/play', {
        'GET /api/auth/me': soloPlayer,
        'GET /api/campaigns': json([]),
        'GET /api/play/game-systems': json([heist, freeJournal]),
        'POST /api/campaigns': async (request) => {
          posted.push(await request.json())
          return Response.json(created, { status: 201 })
        },
        [`GET /api/campaigns/${created.id}`]: json(created),
      })
      const form = await screen.findByRole('form', { name: 'New campaign' })
      await within(form).findByRole('option', { name: 'Heist v1' })
      return form
    }

    it('offers each Flow of the GameSystem and playing freely, preselecting the default Flow', async () => {
      const form = await openForm()

      const flow = within(form).getByLabelText('Flow')
      expect(
        within(flow)
          .getAllByRole('option')
          .map((option) => option.textContent),
      ).toEqual(['Play freely', 'Quick job', 'Full heist'])
      expect(flow).toHaveDisplayValue('Full heist')
    })

    it('shows the description of the chosen Flow when it has one', async () => {
      const user = userEvent.setup()
      const form = await openForm()

      expect(within(form).queryByText('One phase, no hooks.')).not.toBeInTheDocument()
      await user.selectOptions(within(form).getByLabelText('Flow'), 'Quick job')

      expect(within(form).getByText('One phase, no hooks.')).toBeInTheDocument()
    })

    it('creates the campaign along the chosen Flow', async () => {
      const posted: unknown[] = []
      const user = userEvent.setup()
      const form = await openForm(posted)

      await user.type(within(form).getByLabelText('Campaign name'), 'The vault')
      await user.click(within(form).getByRole('button', { name: 'Create campaign' }))

      await screen.findByRole('heading', { level: 1, name: 'The vault' })
      expect(posted).toEqual([
        { name: 'The vault', gameSystemKey: 'heist', flowKey: 'full', playMode: 'table' },
      ])
    })

    it('plays freely with a null Flow key when asked to', async () => {
      const posted: unknown[] = []
      const user = userEvent.setup()
      const form = await openForm(posted)

      await user.selectOptions(within(form).getByLabelText('Flow'), 'Play freely')
      await user.type(within(form).getByLabelText('Campaign name'), 'The vault')
      await user.click(within(form).getByRole('button', { name: 'Create campaign' }))

      await screen.findByRole('heading', { level: 1, name: 'The vault' })
      expect(posted).toEqual([
        { name: 'The vault', gameSystemKey: 'heist', flowKey: null, playMode: 'table' },
      ])
    })

    it('plays on the Table by default, and sends the Page when it is picked', async () => {
      const posted: unknown[] = []
      const user = userEvent.setup()
      const form = await openForm(posted)

      const group = within(within(form).getByRole('radiogroup', { name: 'Play on' }))
      expect(group.getByRole('radio', { name: /^Table/ })).toBeChecked()
      expect(group.getByRole('radio', { name: /^Page/ })).not.toBeChecked()

      await user.click(group.getByRole('radio', { name: /^Page/ }))
      expect(group.getByRole('radio', { name: /^Page/ })).toBeChecked()
      await user.type(within(form).getByLabelText('Campaign name'), 'The vault')
      await user.click(within(form).getByRole('button', { name: 'Create campaign' }))

      await screen.findByRole('heading', { level: 1, name: 'The vault' })
      expect(posted).toEqual([
        { name: 'The vault', gameSystemKey: 'heist', flowKey: 'full', playMode: 'page' },
      ])
    })

    it('resets the choice when the GameSystem changes, and has no Flow select without Flows', async () => {
      const user = userEvent.setup()
      const form = await openForm()

      await user.selectOptions(within(form).getByLabelText('Flow'), 'Quick job')
      await user.selectOptions(within(form).getByLabelText('Game system'), 'Free journal v2')
      expect(within(form).queryByLabelText('Flow')).not.toBeInTheDocument()
      await user.selectOptions(within(form).getByLabelText('Game system'), 'Heist v1')

      expect(within(form).getByLabelText('Flow')).toHaveDisplayValue('Full heist')
    })
  })

  describe('credits and the Flow introduction', () => {
    async function openForm(gameSystems = [fanPreset, freeJournal]) {
      renderAppAt('/play', {
        'GET /api/auth/me': soloPlayer,
        'GET /api/campaigns': json([]),
        'GET /api/play/game-systems': json(gameSystems),
      })
      const form = await screen.findByRole('form', { name: 'New campaign' })
      await within(form).findByRole('option', { name: 'Night Job v1' })
      return form
    }

    it('shows the notice of the chosen GameSystem, with its license as a link', async () => {
      const form = await openForm()

      const about = within(within(form).getByRole('region', { name: 'About this game' }))
      expect(about.getByText(/is not approved or endorsed by the publisher/)).toBeInTheDocument()
      expect(about.getByRole('link', { name: 'Homebrew Content Policy' })).toHaveAttribute(
        'href',
        'https://example.com/homebrew-policy',
      )
    })

    it('shows the license as plain text when the release gives no link', async () => {
      const credits = { notice: 'Fan content.', license: 'A policy', url: null, badge: null }
      const form = await openForm([{ ...fanPreset, credits }])

      const about = within(within(form).getByRole('region', { name: 'About this game' }))
      expect(about.getByText(/A policy/)).toBeInTheDocument()
      expect(about.queryByRole('link')).not.toBeInTheDocument()
    })

    it('shows no notice for a GameSystem without credits, and follows the choice', async () => {
      const user = userEvent.setup()
      const form = await openForm()

      await user.selectOptions(within(form).getByLabelText('Game system'), 'Free journal v2')

      expect(
        within(form).queryByRole('region', { name: 'About this game' }),
      ).not.toBeInTheDocument()
    })

    it('labels the picker "Game system" and shows the description of the chosen one, if any', async () => {
      const user = userEvent.setup()
      const form = await openForm([fanPreset, mythicStyle])

      expect(within(form).queryByLabelText('GameSystem')).not.toBeInTheDocument()
      expect(within(form).getByLabelText('Game system')).toHaveDisplayValue('Night Job v1')
      const description = within(form).getByText('A heist one-shot.')
      expect(description.className).toContain('text-muted-foreground')

      await user.selectOptions(within(form).getByLabelText('Game system'), 'Mythic style v1')

      expect(within(form).queryByText('A heist one-shot.')).not.toBeInTheDocument()
    })

    it('shows the introduction of the chosen Flow, keeping its paragraphs', async () => {
      const form = await openForm()

      const introduction = within(form).getByText(/You play alone/)
      expect(introduction).toHaveTextContent('You play alone. The guide asks one thing at a time.')
      expect(introduction.className).toContain('whitespace-pre-line')
    })

    it('shows no introduction when the Flow has none', async () => {
      const form = await openForm([
        { ...fanPreset, flows: fanPreset.flows.map((flow) => ({ ...flow, introduction: null })) },
      ])

      expect(within(form).queryByText(/You play alone/)).not.toBeInTheDocument()
      expect(within(form).getByLabelText('Flow')).toBeInTheDocument()
    })
  })
})
