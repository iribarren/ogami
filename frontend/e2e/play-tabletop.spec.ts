import { expect, test } from '@playwright/test'

import { player, signIn } from './sign-in.ts'

// Users and the "Mythic-style" preset, whose default Flow guides the campaign, are seeded by
// `make e2e-seed`.

test('a solo player plays a Table campaign from creation and switches it to the Page', async ({
  page,
}) => {
  // Wide enough for the table's desktop layout: the dice panel lies open in the right column.
  await page.setViewportSize({ width: 1440, height: 900 })
  await signIn(page, player, '/play')

  const form = page.getByRole('form', { name: 'New campaign' })
  await form.getByLabel('Campaign name').fill(`Table ${String(Date.now())}`)
  await form.getByLabel('Game system').selectOption('mythic-style')
  // The form's "Play on" defaults to Table: the campaign opens on its one URL, as a table.
  await expect(page.getByRole('radio', { name: /^Table/ })).toBeChecked()
  await form.getByRole('button', { name: 'Create campaign' }).click()
  await expect(page).toHaveURL(/\/play\/campaigns\/[0-9a-f-]{36}$/)
  await expect(page.getByRole('complementary', { name: 'Your side' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Table' })).toHaveCount(0)

  // A mark on the window survives a client-side navigation only: a reload would lose it.
  await page.evaluate(() => {
    Object.assign(window, { tableMark: 'no reload' })
  })

  // The table starts the session itself: no trip to the Play page.
  await page.getByRole('button', { name: 'Start session 1' }).click()

  // The premise phase offers its one Scene Type itself: the current scene's card opens it on the mat.
  await page.getByRole('button', { name: /^Open scene/ }).click()
  const panel = page.getByRole('region', { name: /^Scene:/ })
  const premise = panel.getByRole('region', { name: 'Current step: What is the premise?' })
  await premise.getByLabel('Your answer').fill('A lighthouse keeper vanishes')
  await premise.getByRole('button', { name: 'Record' }).click()
  await expect(panel).toContainText('Next:')
  await page.keyboard.press('Escape')
  await expect(panel).toBeHidden()

  // The dice panel throws and records a roll.
  const tray = page.getByRole('region', { name: 'Dice' })
  await tray.getByRole('button', { name: 'Roll 2d6' }).click()

  // The notebook opens full screen: this scene's answer is there, and a note is written in it.
  await page.getByRole('button', { name: 'Open the whole notebook' }).click()
  const notebook = page.getByRole('dialog', { name: 'Notebook' })
  await expect(notebook.getByText('A lighthouse keeper vanishes')).toBeVisible()
  await notebook.getByRole('textbox', { name: 'New note' }).fill('Written at the table')
  await notebook.getByRole('button', { name: 'Write note' }).click()
  await expect(notebook.getByText('Written at the table')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(notebook).toBeHidden()

  // The Campaign menu plays it on the Page: same URL, the same FlowRun and journal, no reload.
  const campaignUrl = page.url()
  await page.getByRole('button', { name: 'Campaign' }).click()
  await page.getByRole('menuitemradio', { name: 'Page' }).click()
  await expect(page.getByRole('complementary', { name: 'Play tools' })).toBeVisible()
  await expect(page).toHaveURL(campaignUrl)
  const journal = page.getByRole('region', { name: 'Journal' })
  await expect(journal.getByText('A lighthouse keeper vanishes')).toBeVisible()
  await expect(journal.getByText('Written at the table')).toBeVisible()
  await expect(page.getByRole('region', { name: 'Guided play' })).toContainText('Next:')
  expect(await page.evaluate(() => (window as { tableMark?: string }).tableMark)).toBe('no reload')
})
