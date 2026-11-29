import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { viCharacter } from '../characters/fixtures'
import { lostMineCampaign } from '../campaigns/fixtures'
import type { Campaign } from '../campaigns/useCampaigns'
import { atStep, guided, inOpenPlay, promptStep } from '../flow/fixtures'
import { renderTableOf } from './testTable'

const bar = async () => within(await screen.findByRole('region', { name: 'Status bar' }))
const beforeTheFirstSession = (): Campaign => ({
  ...guided({ ...atStep(promptStep), waitsForSession: true, step: null }),
  sessions: [],
  currentSessionNumber: null,
  currentSceneNumber: null,
})

describe('the status bar', () => {
  it('says where play stands and offers the controls of the guided scene', async () => {
    renderTableOf(guided(atStep(promptStep)))

    const status = await bar()
    expect(status.getByText(/Session 2 · .*Into the dark/)).toHaveTextContent('Step: Who walks in?')
    expect(status.getByRole('button', { name: 'Continue the scene' })).toBeInTheDocument()
    expect(status.getByRole('button', { name: 'Pause guidance' })).toBeInTheDocument()
    // Pause is the only guided control at a prompt step, and it sits beside "More": no row of its own.
    expect(status.queryByRole('region', { name: 'Guided controls' })).not.toBeInTheDocument()
    expect(status.queryByRole('button', { name: /^Start session/ })).not.toBeInTheDocument()
  })

  it('spans the table under the reference, sticky at the top', async () => {
    renderTableOf(guided(atStep(promptStep)))

    const status = await screen.findByRole('region', { name: 'Status bar' })
    expect(status.className).toContain('sticky top-0')
    // A sibling of the reference band, not inside the centre column: it is as wide as the band.
    expect(status.parentElement).toBe(
      (await screen.findByRole('region', { name: 'Reference' })).parentElement,
    )
  })

  it('keeps "Pause guidance" on the row of "More"', async () => {
    renderTableOf(guided(atStep(promptStep)))

    const status = await bar()
    expect(status.getByRole('button', { name: 'Pause guidance' }).parentElement).toBe(
      status.getByRole('button', { name: 'More' }).parentElement,
    )
    expect(status.getAllByRole('button', { name: 'Pause guidance' })).toHaveLength(1)
  })

  it('pauses the guidance from the bar', async () => {
    const user = userEvent.setup()
    const { sent } = renderTableOf(guided(atStep(promptStep)), {
      'flow-run/pause': () => Response.json(guided({ ...inOpenPlay, status: 'paused' })),
    })

    await user.click((await bar()).getByRole('button', { name: 'Pause guidance' }))

    await waitFor(() => {
      expect(sent).toHaveProperty(['flow-run/pause'])
    })
    expect(await screen.findByRole('button', { name: 'Resume guidance' })).toBeInTheDocument()
  })

  it('opens the scene from "Continue the scene" and gives the focus back to it', async () => {
    const user = userEvent.setup()
    renderTableOf(guided(atStep(promptStep)))

    const button = (await bar()).getByRole('button', { name: 'Continue the scene' })
    await user.click(button)
    expect(await screen.findByRole('region', { name: 'Scene: Into the dark' })).toBeInTheDocument()

    await user.keyboard('{Escape}')
    await waitFor(() => {
      expect(button).toHaveFocus()
    })
  })

  it('offers "Start session 1" before the first session, with a hint to create characters', async () => {
    const user = userEvent.setup()
    const { sent } = renderTableOf(
      { ...beforeTheFirstSession(), characters: [] },
      { sessions: () => Response.json(guided(atStep(promptStep))) },
    )

    const status = await bar()
    expect(status.getByText(/^No session yet/)).toBeInTheDocument()
    expect(status.getByText(/Create your characters first/)).toBeInTheDocument()
    expect(status.queryByRole('button', { name: 'Continue the scene' })).not.toBeInTheDocument()
    await user.click(status.getByRole('button', { name: 'Start session 1' }))

    await waitFor(() => {
      expect(sent).toHaveProperty(['sessions'])
    })
  })

  it('does not ask for characters when the campaign has some', async () => {
    renderTableOf({ ...beforeTheFirstSession(), characters: [viCharacter] })

    const status = await bar()
    expect(status.getByRole('button', { name: 'Start session 1' })).toBeInTheDocument()
    expect(status.queryByText(/Create your characters first/)).not.toBeInTheDocument()
  })

  it('keeps the session controls under "More"', async () => {
    const user = userEvent.setup()
    renderTableOf(guided(atStep(promptStep)))

    const status = await bar()
    expect(status.queryByRole('button', { name: 'Rename scene' })).not.toBeInTheDocument()
    await user.click(status.getByRole('button', { name: 'More' }))

    expect(status.getByRole('button', { name: 'Rename scene' })).toBeInTheDocument()
    expect(status.getByLabelText('Scene Type')).toBeInTheDocument()
  })

  it('offers a new scene and the end of the session in free play', async () => {
    const user = userEvent.setup()
    renderTableOf({ ...lostMineCampaign, flowRun: null })

    const status = await bar()
    await user.click(status.getByRole('button', { name: 'More' }))

    expect(status.getByRole('button', { name: 'End session' })).toBeInTheDocument()
    expect(status.getByRole('form', { name: 'New scene' })).toBeInTheDocument()
  })
})
