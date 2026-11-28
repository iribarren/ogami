import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { heistTrackers } from '../campaigns/fixtures'
import type { Campaign } from '../campaigns/useCampaigns'
import { atStep, atTheScenePick, guided, promptStep } from '../flow/fixtures'
import { renderTableOf } from './testTable'

/** jsdom has no `matchMedia`: this one says whether the screen is a phone (the table's one query). */
function screenIs(phone: boolean) {
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    writable: true,
    value: (query: string) => ({
      matches: query.includes('max-width') && phone,
      media: query,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
    }),
  })
}

const onRoad = (): Campaign => {
  const flowRun = atStep(promptStep)
  const campaign = guided({
    ...flowRun,
    progress: flowRun.progress === null ? null : { ...flowRun.progress, phaseKey: 'road' },
  })
  return {
    ...campaign,
    trackers: heistTrackers,
    // The flow shows its own Trackers while it guides.
    flows: campaign.flows.map((flow) => ({
      ...flow,
      trackers: heistTrackers.map(({ key }) => key),
    })),
  }
}

const sheets = [
  ['Deck', ['Deck']],
  ['Party', ['Characters', 'Trackers']],
  ['Dice', ['Dice']],
  ['Oracles', ['Oracles']],
  ['Story', ['Threads', 'NPCs', 'Places', 'Facts']],
] as const

afterEach(() => {
  Reflect.deleteProperty(window, 'matchMedia')
  localStorage.clear()
})

describe('the dock', () => {
  it('has five buttons under the table', async () => {
    renderTableOf(onRoad())

    const dock = within(await screen.findByRole('navigation', { name: 'Table tools' }))
    expect(dock.getAllByRole('button').map((button) => button.textContent)).toEqual(
      sheets.map(([label]) => label),
    )
  })

  it.each(sheets)(
    'opens the %s sheet with the same panels as the columns',
    async (label, panels) => {
      const user = userEvent.setup()
      renderTableOf(onRoad())

      const dock = within(await screen.findByRole('navigation', { name: 'Table tools' }))
      await user.click(dock.getByRole('button', { name: label }))

      const dialog = within(await screen.findByRole('dialog', { name: label }))
      const headings = dialog
        .getAllByRole('heading', { level: 2 })
        .map((heading) => heading.textContent)
      expect(headings).toEqual([label, ...panels])
    },
  )

  it('has its Close at the top of the sheet, which stays while the panels scroll, and closes it', async () => {
    const user = userEvent.setup()
    renderTableOf(onRoad())

    await user.click(
      within(await screen.findByRole('navigation', { name: 'Table tools' })).getByRole('button', {
        name: 'Story',
      }),
    )
    const dialog = within(await screen.findByRole('dialog', { name: 'Story' }))
    const close = dialog.getByRole('button', { name: 'Close' })

    expect(dialog.getAllByRole('button')[0]).toBe(close)
    expect(close.parentElement).toHaveClass('sticky', 'top-0')
    await user.click(close)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('closes on Escape', async () => {
    const user = userEvent.setup()
    renderTableOf(onRoad())

    await user.click(
      within(await screen.findByRole('navigation', { name: 'Table tools' })).getByRole('button', {
        name: 'Dice',
      }),
    )
    await screen.findByRole('dialog', { name: 'Dice' })
    await user.keyboard('{Escape}')

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })
  })
})

describe('the table on a phone', () => {
  beforeEach(() => {
    screenIs(true)
  })

  it('folds the reference to one line, without its button, even before the first session', async () => {
    renderTableOf({
      ...onRoad(),
      sessions: [],
      currentSessionNumber: null,
      currentSceneNumber: null,
    })

    const band = within(await screen.findByRole('region', { name: 'Reference' }))
    expect(band.getByRole('list', { name: 'Phases' })).toBeInTheDocument()
    expect(band.queryByRole('button')).not.toBeInTheDocument()
    expect(band.queryByRole('img')).not.toBeInTheDocument()
  })

  it('keeps the status bar to the main action and "More", which holds the guided controls', async () => {
    const user = userEvent.setup()
    renderTableOf(onRoad())

    const bar = within(await screen.findByRole('region', { name: 'Status bar' }))
    expect(bar.getByRole('button', { name: 'Continue the scene' })).toBeInTheDocument()
    expect(bar.queryByRole('region', { name: 'Guided controls' })).not.toBeInTheDocument()

    await user.click(bar.getByRole('button', { name: 'More' }))
    expect(bar.getByRole('region', { name: 'Guided controls' })).toBeInTheDocument()
  })

  it('opens the scene with a "← Table" bar on top, the dock still there', async () => {
    const user = userEvent.setup()
    renderTableOf(onRoad())

    await user.click(await screen.findByRole('button', { name: 'Open scene Into the dark' }))

    const scene = within(await screen.findByRole('region', { name: 'Scene: Into the dark' }))
    const back = scene.getByRole('button', { name: 'Back to the table' })
    expect(back).toHaveTextContent('Table')
    expect(back).not.toHaveTextContent('Back to the table')
    expect(screen.getByRole('navigation', { name: 'Table tools' })).toBeInTheDocument()
    await user.click(back)
    expect(await screen.findByRole('list', { name: 'This session' })).toBeInTheDocument()
  })

  it('opens the Story sheet from a Threads link, as there is no column to open', async () => {
    const user = userEvent.setup()
    renderTableOf(onRoad())

    await user.click(await screen.findByRole('button', { name: 'Open scene Into the dark' }))
    const lists = within(await screen.findByRole('navigation', { name: 'Lists' }))
    await user.click(lists.getByRole('button', { name: 'Threads' }))

    const dialog = within(await screen.findByRole('dialog', { name: 'Story' }))
    expect(dialog.getByRole('heading', { level: 2, name: 'Threads' })).toBeInTheDocument()
  })

  it('holds the deck in its sheet, with its pick button', async () => {
    const user = userEvent.setup()
    renderTableOf(guided(atTheScenePick()))

    await user.click(
      within(await screen.findByRole('navigation', { name: 'Table tools' })).getByRole('button', {
        name: 'Deck',
      }),
    )
    const sheet = within(await screen.findByRole('dialog', { name: 'Deck' }))
    expect(sheet.getByRole('button', { name: 'Choose the next Scene Type' })).toBeInTheDocument()
  })
})
