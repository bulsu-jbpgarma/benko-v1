import { Link } from 'react-router'
import formatPrice from '../formatPrice.js'
import ProductCover, { CoverBackdrop } from './ProductCover.jsx'
import StoreIcon from './StoreIcon.jsx'
import { toast } from 'sonner'
import { useNavigate } from 'react-router'
import { useAuth } from '../../auth/context/useAuth.js'

export default function CatalogCard({ manga, product, quantity, onAdd, browsing, onDetails }) {
  const { user, wishlistIds, wishlistLoading, toggleWishlist } = useAuth()
  const navigate = useNavigate()
  const saved = wishlistIds.includes(product.id)
  const canAdd = product && quantity < product.stock
  const details = `/products/${product.id}`
  const state = { browsing }

  return (
    <article className="group/card flex h-full min-w-0 flex-col overflow-hidden rounded-sm border border-border bg-surface transition-transform duration-200 hover:z-10 hover:scale-[1.02] motion-reduce:transition-none motion-reduce:hover:scale-100">
      <div className="relative isolate grid min-h-72 place-items-center overflow-hidden border-b border-border bg-field px-2 py-4 sm:min-h-80 sm:px-3 sm:py-5">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
          <CoverBackdrop manga={manga} />
          <div className="absolute inset-0 bg-background/65" />
        </div>
        <Link to={details} state={state} onClick={onDetails} tabIndex={-1} aria-label={`View ${manga.title}`} className="relative z-[1] grid w-full place-items-center">
          <ProductCover manga={manga} className="w-[92%] max-w-52 object-contain" />
        </Link>
        <button type="button" disabled={Boolean(user) && wishlistLoading} aria-label={`${saved ? 'Remove from' : 'Add to'} wishlist: ${manga.title}`}
          aria-pressed={saved} onClick={async () => {
            if (!user) { navigate('/sign-in', { state: { from: window.location.pathname } }); return }
            try { await toggleWishlist(product.id) } catch { toast.error('Could not update your wishlist.', { toasterId: 'storefront' }) }
          }}
          className={`absolute end-3 top-3 z-10 grid size-11 place-items-center rounded-full bg-background/80 transition-colors hover:bg-background ${saved ? 'text-accent' : 'text-foreground'}`}>
          <StoreIcon name="heart" className="size-4" />
        </button>
      </div>
      <div className="flex flex-1 flex-col gap-3 p-3 sm:p-4">
        <div className="group relative min-h-11 space-y-1">
          <p className="truncate text-xs font-medium text-muted">{(manga.genres[0] ?? 'Manga').replace(/\b\w/g, (letter) => letter.toUpperCase())}</p>
            <h3 className="min-h-[2lh] text-base leading-tight font-semibold sm:text-lg">
            <Link to={details} state={state} onClick={onDetails} className="block text-left text-foreground after:absolute after:inset-0">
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
              </div>
              <div className="flex flex-wrap items-baseline gap-x-2">
                <p className="text-[26px] leading-none font-semibold text-accent tabular-nums">{formatPrice(product.price)}</p>
              </div>
              <div className="relative z-10 flex min-w-0 gap-2">
                <button type="button" disabled={!canAdd} onClick={(event) => { event.stopPropagation(); onAdd(product, manga.title) }}
                  aria-label={canAdd ? `Buy now: ${manga.title}, volume ${product.volume}` : `No more stock for ${manga.title}`}
                   className="motion-press inline-flex min-h-11 min-w-0 flex-1 items-center justify-center rounded-sm bg-action px-3 text-sm font-bold hover:bg-action-hover disabled:cursor-default disabled:opacity-60">
                  {canAdd ? 'Buy now' : product.stock ? 'Stock limit reached' : 'Out of stock'}
                </button>
                <button type="button" disabled={!canAdd} onClick={(event) => { event.stopPropagation(); onAdd(product, manga.title) }}
                  aria-label={canAdd ? `Add to cart: ${manga.title}, volume ${product.volume}` : `No more stock for ${manga.title}`}
                   className="motion-press inline-flex min-h-11 min-w-11 items-center justify-center rounded-sm bg-transparent px-2 hover:bg-foreground/5 hover:text-accent disabled:cursor-default disabled:opacity-60">
                  <StoreIcon name="bag" className="size-6" />
                </button>
              </div>
            </>
          ) : <p className="text-sm text-muted">No physical edition listed</p>}
        </div>
      </div>
    </article>
  )
}
