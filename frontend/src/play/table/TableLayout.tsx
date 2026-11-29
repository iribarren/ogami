import type { ReactNode } from 'react'

/**
 * The table's layout (D8): the reference band on top, the status bar under it as wide as the band,
 * then three columns from `lg` up, 20rem on each side and the centre taking the rest. The left
 * column is the player's side, the right the dice, the oracles and the world; the centre holds the
 * mat and the notebook. The bar spans the table, so it stays short while it sticks at the top.
 * Below `lg` (D10) the side columns are gone (`null`), their panels are in the dock's sheets (`TableDock`),
 * and the room under the notebook is the dock's.
 */
export function TableLayout({
  reference,
  status,
  mat,
  notebook,
  left,
  right,
}: {
  reference: ReactNode
  status: ReactNode
  mat: ReactNode
  notebook: ReactNode
  /** `null` on a phone: the panels are in the dock's sheets, not in a column. */
  left: ReactNode
  right: ReactNode
}) {
  return (
    <div className="@container space-y-3 rounded-2xl bg-[var(--table-surface)] p-2 max-lg:pb-20 @3xl:p-4">
      {reference}
      {status}
      <div className="grid gap-3 lg:grid-cols-[20rem_minmax(0,1fr)_20rem] lg:items-start">
        <div className="min-w-0 space-y-3 lg:col-start-2 lg:row-start-1">
          {mat}
          {notebook}
        </div>
        {left !== null && (
          <aside
            aria-label="Your side"
            className="min-w-0 space-y-3 max-lg:hidden lg:col-start-1 lg:row-start-1"
          >
            {left}
          </aside>
        )}
        {right !== null && (
          <aside
            aria-label="The story and the world"
            className="min-w-0 space-y-3 max-lg:hidden lg:col-start-3 lg:row-start-1"
          >
            {right}
          </aside>
        )}
      </div>
    </div>
  )
}
