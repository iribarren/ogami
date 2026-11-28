import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import type { Campaign } from '../campaigns/useCampaigns'
import { atStep, guided, promptStep } from '../flow/fixtures'
import { miniRelease } from '@/shared/print/testRelease'
import { ReferenceBand } from './ReferenceBand'
import { renderTableOf } from './testTable'

// The test release plays the flow "tour", whose phases are "road" and "end".
const onRoad = (): Campaign => {
  const flowRun = atStep(promptStep)
  const campaign = guided({
    ...flowRun,
    progress: flowRun.progress === null ? null : { ...flowRun.progress, phaseKey: 'road' },
  })
  return {
    ...campaign,
    flows: campaign.flows.map((flow) => ({ ...flow, introduction: 'Draw a card, play a scene.' })),
  }
}
const beforeTheFirstSession = (): Campaign => ({
  ...onRoad(),
  sessions: [],
  currentSessionNumber: null,
  currentSceneNumber: null,
})
const key = (campaign: Campaign) => `ogami.table.reference.${campaign.id}`

describe('the reference band', () => {
  beforeEach(() => {
    localStorage.clear()
  })
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('is open before the first session, with the introduction and the flow map side by side', async () => {
    renderTableOf(beforeTheFirstSession())

    const band = within(await screen.findByRole('region', { name: 'Reference' }))
    expect(band.getByText('How this flow works')).toBeInTheDocument()
    const road = band.getByRole('img', { name: /Flow diagram: Tour/ })
    // Selected is drawn thick in the primary colour: only the current phase's box is.
    const marked = road.querySelectorAll('rect[stroke-width="3"]')
    expect(marked).toHaveLength(1)
    expect(marked[0]?.parentElement?.textContent).toContain('Road')
    expect(band.getByRole('button', { name: /Hide the reference/ })).toBeInTheDocument()
  })

  it('is one line of phases with the current one marked once a session has begun', async () => {
    renderTableOf(onRoad())

    const band = within(await screen.findByRole('region', { name: 'Reference' }))
    const phases = within(band.getByRole('list', { name: 'Phases' })).getAllByRole('listitem')
    expect(phases.map((phase) => phase.textContent)).toEqual(['Road', '›End'])
    expect(phases[0]).toHaveAttribute('aria-current', 'step')
    expect(phases[1]).not.toHaveAttribute('aria-current')
    expect(band.queryByRole('img')).not.toBeInTheDocument()
  })

  it('remembers the choice of the player for this campaign', async () => {
    const user = userEvent.setup()
    const campaign = onRoad()
    renderTableOf(campaign)

    await user.click(await screen.findByRole('button', { name: /Show the reference/ }))
    expect(screen.getByRole('img', { name: /Flow diagram: Tour/ })).toBeInTheDocument()
    expect(localStorage.getItem(key(campaign))).toBe('open')

    await user.click(screen.getByRole('button', { name: /Hide the reference/ }))
    expect(screen.queryByRole('img', { name: /Flow diagram/ })).not.toBeInTheDocument()
    expect(localStorage.getItem(key(campaign))).toBe('closed')
  })

  it('opens from a remembered choice, even after the first session', async () => {
    const campaign = onRoad()
    localStorage.setItem(key(campaign), 'open')
    renderTableOf(campaign)

    expect(await screen.findByRole('img', { name: /Flow diagram: Tour/ })).toBeInTheDocument()
  })

  it('works when the storage cannot be read or written', async () => {
    const user = userEvent.setup()
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked')
    })
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked')
    })
    renderTableOf(beforeTheFirstSession())

    expect(await screen.findByRole('img', { name: /Flow diagram: Tour/ })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /Hide the reference/ }))
    await waitFor(() => {
      expect(screen.queryByRole('img', { name: /Flow diagram/ })).not.toBeInTheDocument()
    })
  })

  it('says why a flow the release does not have cannot be drawn', async () => {
    renderTableOf({ ...beforeTheFirstSession(), flowKey: 'unknown' })

    expect(await screen.findByRole('alert')).toHaveTextContent(
      /cannot be drawn: .*no flow "unknown"/,
    )
  })

  it('is not there for a campaign without a flow', async () => {
    renderTableOf({ ...onRoad(), flowKey: null, flowRun: null })

    expect(await screen.findByRole('heading', { name: 'The lost mine' })).toBeInTheDocument()
    expect(screen.queryByRole('region', { name: 'Reference' })).not.toBeInTheDocument()
  })

  it('follows the remembered choice of another campaign without a remount', () => {
    const mini = miniRelease()
    const content = {
      ...mini,
      flows: mini.flows.map((flow) => ({ ...flow, key: 'tour', name: 'Tour' })),
    }
    const first = onRoad()
    const second = { ...onRoad(), id: 'second-campaign' }
    localStorage.setItem(key(first), 'open')
    localStorage.setItem(key(second), 'closed')

    const { rerender } = render(<ReferenceBand campaign={first} content={content} />)
    expect(screen.getByRole('button', { name: /Hide the reference/ })).toBeInTheDocument()

    rerender(<ReferenceBand campaign={second} content={content} />)
    expect(screen.getByRole('button', { name: /Show the reference/ })).toBeInTheDocument()
    rerender(<ReferenceBand campaign={first} content={content} />)
    expect(screen.getByRole('button', { name: /Hide the reference/ })).toBeInTheDocument()
  })
})
