import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { atStep, guided, inOpenPlay, promptStep } from '../flow/fixtures'
import { renderTableOf } from './testTable'

const openScene = async (user: ReturnType<typeof userEvent.setup>) => {
  const card = await screen.findByRole('button', { name: 'Open scene Into the dark' })
  await user.click(card)
  return {
    card,
    scene: within(await screen.findByRole('region', { name: 'Scene: Into the dark' })),
  }
}

describe('the open scene', () => {
  it('lies on the mat in place of its cards, with the guided step and a bar on top', async () => {
    const user = userEvent.setup()
    renderTableOf(guided(atStep(promptStep)))

    const { scene } = await openScene(user)

    // A card on the mat, not a dialog: the mat's own cards give way to it.
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.queryByRole('list', { name: 'This session' })).not.toBeInTheDocument()
    expect(scene.getByRole('heading', { name: 'Into the dark' })).toBeInTheDocument()
    expect(scene.getByText('Now playing')).toBeInTheDocument()
    expect(scene.getByRole('button', { name: 'Back to the table' })).toHaveFocus()
    expect(scene.getByRole('button', { name: 'Close the scene' })).toBeInTheDocument()
    expect(scene.getByRole('region', { name: 'Focus mode' })).toBeInTheDocument()
    expect(scene.getByText('Who walks in?')).toBeInTheDocument()
    // The guided controls live in the status bar, not in the scene.
    expect(scene.queryByRole('region', { name: 'Guided controls' })).not.toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Notebook' })).toBeInTheDocument()
  })

  it('closes with Escape, and the card that opened it gets the focus back', async () => {
    const user = userEvent.setup()
    renderTableOf(guided(atStep(promptStep)))
    await openScene(user)

    await user.keyboard('{Escape}')

    await waitFor(() => {
      expect(screen.queryByRole('region', { name: 'Scene: Into the dark' })).not.toBeInTheDocument()
    })
    expect(screen.getByRole('button', { name: 'Open scene Into the dark' })).toHaveFocus()
  })

  it.each(['Back to the table', 'Close the scene'])('closes with "%s"', async (name) => {
    const user = userEvent.setup()
    renderTableOf(guided(atStep(promptStep)))
    const { scene } = await openScene(user)

    await user.click(scene.getByRole('button', { name }))

    expect(await screen.findByRole('list', { name: 'This session' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Open scene Into the dark' })).toHaveFocus()
  })

  it('leaves Escape to a dialog opened from the table, and closes on the next one', async () => {
    const user = userEvent.setup()
    renderTableOf(guided(atStep(promptStep)))
    await openScene(user)

    await user.click(screen.getByRole('button', { name: 'Open the whole notebook' }))
    await screen.findByRole('dialog', { name: 'Notebook' })
    await user.keyboard('{Escape}')

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })
    expect(screen.getByRole('region', { name: 'Scene: Into the dark' })).toBeInTheDocument()
    await user.keyboard('{Escape}')
    await waitFor(() => {
      expect(screen.queryByRole('region', { name: 'Scene: Into the dark' })).not.toBeInTheDocument()
    })
  })

  it('keeps the scene open when Escape is pressed while typing in the notebook', async () => {
    const user = userEvent.setup()
    renderTableOf(guided(atStep(promptStep)))
    await openScene(user)

    const note = screen.getByRole('textbox', { name: 'New note' })
    await user.click(note)
    await user.keyboard('{Escape}')

    expect(screen.getByRole('region', { name: 'Scene: Into the dark' })).toBeInTheDocument()
    expect(note).toHaveFocus()
  })

  it('closes on Escape from the page while an unrelated overlay is closed or absent', async () => {
    const user = userEvent.setup()
    renderTableOf(guided(atStep(promptStep)))
    await openScene(user)

    // An overlay sits in the DOM but the key does not go down inside it.
    const stray = document.createElement('div')
    stray.setAttribute('role', 'dialog')
    document.body.append(stray)
    try {
      await user.click(document.body)
      await user.keyboard('{Escape}')
      await waitFor(() => {
        expect(
          screen.queryByRole('region', { name: 'Scene: Into the dark' }),
        ).not.toBeInTheDocument()
      })
    } finally {
      stray.remove()
    }
  })

  it('leaves Escape to an open dialog that holds the key', async () => {
    const user = userEvent.setup()
    renderTableOf(guided(atStep(promptStep)))
    await openScene(user)

    await user.click(screen.getByRole('button', { name: 'Open the whole notebook' }))
    const dialog = await screen.findByRole('dialog', { name: 'Notebook' })
    fireEvent.keyDown(within(dialog).getByRole('button', { name: 'Close' }), { key: 'Escape' })

    expect(screen.getByRole('region', { name: 'Scene: Into the dark' })).toBeInTheDocument()
  })

  it('stays open while a command refreshes the campaign', async () => {
    const user = userEvent.setup()
    renderTableOf(guided(atStep(promptStep)), {
      'flow-run/skip': () => Response.json({ ...guided(inOpenPlay), playMode: 'table' }),
    })

    const { scene } = await openScene(user)
    await user.click(await scene.findByRole('button', { name: 'Skip' }))

    await waitFor(() => {
      expect(scene.queryByText('Who walks in?')).not.toBeInTheDocument()
    })
    expect(screen.getByRole('region', { name: 'Scene: Into the dark' })).toBeInTheDocument()
  })

  it('says so for a campaign without a guided flow', async () => {
    const user = userEvent.setup()
    renderTableOf({ ...guided(atStep(promptStep)), flowKey: null, flowRun: null })

    const { scene } = await openScene(user)

    expect(scene.getByText(/plays without a guided flow/)).toBeInTheDocument()
  })

  it('has a Play card in the place of a missing current scene, to reach the phase steps', async () => {
    const user = userEvent.setup()
    renderTableOf({
      ...guided({ ...atStep(promptStep), waitsForSession: true, step: null }),
      currentSceneNumber: null,
    })

    expect(screen.queryByRole('button', { name: /^Open scene/ })).not.toBeInTheDocument()
    await user.click(await screen.findByRole('button', { name: 'Play' }))

    const scene = within(await screen.findByRole('region', { name: 'Play' }))
    expect(scene.getByText(/No scene is under way/)).toBeInTheDocument()
    expect(scene.getByRole('button', { name: 'Start session' })).toBeInTheDocument()
    expect(scene.queryByText('Now playing')).not.toBeInTheDocument()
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
        return Response.json({ ...guided(atStep(promptStep)), playMode: 'table' })
      },
    })
    // The campaign answers the first read with no scene, the next ones with the started scene.
    await user.click(await screen.findByRole('button', { name: 'Play' }))
    const scene = within(await screen.findByRole('region', { name: 'Play' }))
    await user.click(scene.getByRole('button', { name: 'Start session' }))
    expect(started).toBe(true)
    await screen.findByRole('region', { name: 'Scene: Into the dark' })

    await user.keyboard('{Escape}')

    const card = await screen.findByRole('button', { name: 'Open scene Into the dark' })
    await waitFor(() => {
      expect(card).toHaveFocus()
    })
  })
})
