import { cn } from '@/shared/lib/utils'

import './tableMotion.css'

/**
 * The back of a card, for the deck: the release's pinned back image when it pinned one, else a
 * plain card in the Theme's colours.
 */
export function CardBack({ image, className }: { image: string | null; className?: string }) {
  return (
    <div
      aria-hidden="true"
      data-testid="card-back"
      className={cn(
        'aspect-[63/88] rounded-lg border bg-primary/20 bg-cover bg-center shadow-[var(--table-card-shadow)] ring-1 ring-primary/30 ring-inset',
        className,
      )}
      style={image === null ? undefined : { backgroundImage: `url("${image}")` }}
    />
  )
}

/**
 * The deck as a stack of card backs (D9): two more backs peek out under the top one. They are
 * decoration, so the stack keeps the size and the accessible name of its button.
 */
export function CardStack({ image }: { image: string | null }) {
  return (
    <span className="relative mr-2 mb-2 block">
      <span
        aria-hidden="true"
        className="absolute inset-0 translate-x-2 translate-y-2 rounded-lg border bg-primary/20 shadow-[var(--table-card-shadow)]"
      />
      <span
        aria-hidden="true"
        className="absolute inset-0 translate-x-1 translate-y-1 rounded-lg border bg-primary/20 shadow-[var(--table-card-shadow)]"
      />
      <CardBack image={image} className="relative" />
    </span>
  )
}
