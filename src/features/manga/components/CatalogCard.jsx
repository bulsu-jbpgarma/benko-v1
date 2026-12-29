import { Link } from 'react-router'
import formatPrice from '../formatPrice.js'
import ProductCover, { CoverBackdrop } from './ProductCover.jsx'
import StoreIcon from './StoreIcon.jsx'

export default function CatalogCard({ manga, product, quantity, onAdd, browsing, onDetails }) {
  const canAdd = product && quantity < product.stock
  const details = `/products/${manga.id}`
  const state = { browsing }

  return (
    <article className="flex h-full min-w-0 flex-col overflow-hidden rounded-sm border border-border bg-surface">
      <Link to={details} state={state} onClick={onDetails} tabIndex={-1} aria-label={`View ${manga.title}`}
        className="relative isolate grid place-items-center overflow-hidden border-b border-border bg-field px-3 py-6 sm:px-6">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
          <CoverBackdrop manga={manga} />
          <div className="absolute inset-0 bg-background/65" />
        </div>
        <ProductCover manga={manga} className="w-full max-w-36" />
      </Link>
      <div className="flex flex-1 flex-col gap-3 p-3 sm:p-4">
        <div className="group relative min-h-11 space-y-1">
          <p className="truncate text-xs font-bold tracking-wider text-muted uppercase">{manga.genres[0] ?? 'Manga'}</p>
          <h3 className="min-h-[2lh] text-base leading-tight font-bold sm:text-lg">
            <Link to={details} state={state} onClick={onDetails} className="block text-left group-hover:text-link after:absolute after:inset-0">
              <span className="line-clamp-2 wrap-anywhere">{manga.title}</span>
            </Link>
          </h3>
          <p className="min-h-lh truncate text-sm text-muted">{manga.authors.join(', ')}</p>
        </div>
        <div className="mt-auto space-y-2.5 border-t border-border pt-3">
          {product ? (
            <>
              <div className="space-y-0.5 text-muted">
                <p className="text-sm">Vol. {product.volume} · {product.edition}</p>
                {manga.cover && <p className="text-xs">Series cover · edition unverified</p>}
              </div>
              <div className="flex flex-wrap items-baseline gap-x-2">
                <p className="text-lg font-bold tabular-nums">{formatPrice(product.price)}</p>
                {product.demo && <p className="text-xs text-muted">Sample price</p>}
              </div>
              <button type="button" disabled={!canAdd} onClick={() => onAdd(product, manga.title)}
                aria-label={canAdd ? `Add to cart: ${manga.title}, volume ${product.volume}` : `No more stock for ${manga.title}`}
                className="inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-sm border border-field-border px-2 text-sm font-bold hover:border-link hover:bg-action-hover disabled:cursor-default disabled:opacity-60">
                <StoreIcon name="plus" className="size-4 shrink-0" />
                {canAdd ? `Add to cart${quantity ? ` (${quantity})` : ''}` : product.stock ? 'Stock limit reached' : 'Out of stock'}
              </button>
            </>
          ) : <p className="text-sm text-muted">No physical edition listed</p>}
        </div>
      </div>
    </article>
  )
}
