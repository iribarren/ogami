import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { atStep, guided, inOpenPlay, promptStep } from '../flow/fixtures'
import { renderTableOf } from './testTable'

describe('the scene panel', () => {
  it('opens from the current scene card with the guided step, and Escape closes it', async () => {
    const user = userEvent.setup()
    renderTableOf(guided(atStep(promptStep)))

    const card = await screen.findByRole('button', { name: 'Open scene Into the dark' })
    await user.click(card)
    const dialog = within(await screen.findByRole('dialog', { name: 'Scene: Into the dark' }))
    expect(dialog.getByRole('region', { name: 'Focus mode' })).toBeInTheDocument()
    expect(dialog.getByText('Who walks in?')).toBeInTheDocument()
    // The guided controls live in the status bar, not in the scene.
    expect(dialog.queryByRole('region', { name: 'Guided controls' })).not.toBeInTheDocument()

    await user.keyboard('{Escape}')
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })
    expect(card).toHaveFocus()
  })

  it('stays open while a command refreshes the campaign', async () => {
    const user = userEvent.setup()
    renderTableOf(guided(atStep(promptStep)), {
      'flow-run/skip': () => Response.json(guided(inOpenPlay)),
    })

    await user.click(await screen.findByRole('button', { name: 'Open scene Into the dark' }))
    const dialog = within(await screen.findByRole('dialog'))
    await user.click(await dialog.findByRole('button', { name: 'Skip' }))

    await waitFor(() => {
      expect(dialog.queryByText('Who walks in?')).not.toBeInTheDocument()
    })
    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })

  it('has a Play card in the place of a missing current scene, to reach the phase steps', async () => {
    const user = userEvent.setup()
    renderTableOf({
      ...guided({ ...atStep(promptStep), waitsForSession: true, step: null }),
      currentSceneNumber: null,
    })

    expect(screen.queryByRole('button', { name: /^Open scene/ })).not.toBeInTheDocument()
    await user.click(await screen.findByRole('button', { name: 'Play' }))

    const dialog = within(await screen.findByRole('dialog', { name: 'Play' }))
    expect(dialog.getByRole('button', { name: 'Start session' })).toBeInTheDocument()
  })

  it('returns focus to the current scene card when the Play stand-in is gone after a start', async () => {
    const user = userEvent.setup()
    let started = false
    const noScene = {
      ...guided({ ...atStep(promptStep), waitsForSession: true, step: null }),
      currentSceneNumber: null,
    }
    renderTableOf(noScene, {
      sessions: () => {
        started = true
        return Response.json(guided(atStep(promptStep)))
      },
    })
    // The campaign answers the first read with no scene, the next ones with the started scene.
    await user.click(await screen.findByRole('button', { name: 'Play' }))
    const dialog = within(await screen.findByRole('dialog', { name: 'Play' }))
    await user.click(dialog.getByRole('button', { name: 'Start session' }))
    expect(started).toBe(true)
    const card = await screen.findByRole('button', {
      name: 'Open scene Into the dark',
      hidden: true,
    })

    await user.keyboard('{Escape}')
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })
    expect(card).toHaveFocus()
  })
})
