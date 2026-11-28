import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { freeJournalV3, lostMineCampaign } from '../campaigns/fixtures'
import { renderTableOf } from './testTable'

describe('the table header', () => {
  it('has the campaign name and a Campaign menu with the transfer', async () => {
    const user = userEvent.setup()
    renderTableOf(lostMineCampaign)

    expect(await screen.findByRole('heading', { name: 'The lost mine' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Continue in a new campaign/ })).toBeNull()
    await user.click(screen.getByRole('button', { name: 'Campaign' }))
    const menu = within(await screen.findByRole('menu'))
    expect(menu.queryByRole('menuitem', { name: /^Upgrade to/ })).not.toBeInTheDocument()
    await user.click(menu.getByRole('menuitem', { name: 'Continue in a new campaign' }))

    // The dialog outlives the menu that opened it.
    const dialog = within(await screen.findByRole('dialog'))
    expect(dialog.getByRole('heading', { name: /Continue The lost mine/ })).toBeInTheDocument()
    await waitFor(() => {
      expect(screen.queryByRole('menu')).not.toBeInTheDocument()
    })
    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })

  it('offers the upgrade when the GameSystem has a newer release', async () => {
    const user = userEvent.setup()
    renderTableOf(lostMineCampaign, {}, [], {
      'GET /api/play/game-systems': () => Response.json([{ ...freeJournalV3, version: 3 }]),
    })

    await user.click(await screen.findByRole('button', { name: 'Campaign' }))
    await user.click(await screen.findByRole('menuitem', { name: 'Upgrade to v3' }))

    expect(await screen.findByRole('dialog', { name: /Upgrade The lost mine to v3/ })).toBeVisible()
  })
})
