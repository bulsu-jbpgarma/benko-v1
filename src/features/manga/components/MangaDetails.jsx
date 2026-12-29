import formatPrice from '../formatPrice.js'
import ProductCover from './ProductCover.jsx'
import StoreIcon from './StoreIcon.jsx'

export default function MangaDetails({ dialogRef, manga, product }) {
  return (
    <dialog ref={dialogRef} aria-labelledby="manga-details-heading"
      className="m-auto max-h-[85dvh] w-[calc(100%-2rem)] max-w-2xl overflow-y-auto rounded-sm border border-border bg-surface p-5 text-foreground backdrop:bg-black/70 sm:p-7">
      <div className="flex items-start justify-between gap-4">
        <h2 id="manga-details-heading" className="font-display text-3xl leading-tight font-bold break-words">{manga?.title ?? 'Manga details'}</h2>
        <form method="dialog" className="shrink-0">
          <button type="submit" aria-label="Close manga details" className="grid size-11 place-items-center rounded-sm border border-field-border hover:bg-field">
            <StoreIcon name="close" />
          </button>
        </form>
      </div>
      {manga && (
        <div className="mt-5 grid gap-5 sm:grid-cols-[10rem_minmax(0,1fr)]">
          <div>
            <ProductCover manga={manga} size={512} className="w-full max-w-40" />
            {manga.cover && <p className="mt-2 text-xs text-muted">MangaDex series cover. Exact physical edition not verified.</p>}
          </div>
          <div className="min-w-0">
            {manga.authors.length > 0 && <p className="font-bold break-words">{manga.authors.join(', ')}</p>}
            {manga.genres.length > 0 && <p className="mt-1 text-sm text-muted">{manga.genres.join(' · ')}</p>}
            <p className="mt-4 text-sm break-words whitespace-pre-line text-muted">{manga.description || 'No description is available.'}</p>
            <p className="mt-5 border-t border-border pt-4 text-sm">
              {product
                ? `Vol. ${product.volume} · ${product.edition} · ${formatPrice(product.price)}${product.demo ? ' sample price' : ` · SKU ${product.sku}`}`
                : 'No physical edition listed'}
            </p>
          </div>
        </div>
      )}
    </dialog>
  )
}
