import formatPrice from '../formatPrice.js'
import ProductCover from './ProductCover.jsx'
import StoreIcon from './StoreIcon.jsx'

export default function MangaCard({ product, quantity, onAdd }) {
  return (
    <article className="flex h-full min-w-0 flex-col overflow-hidden rounded-sm border border-border bg-surface">
      <div className="relative grid place-items-center border-b border-border bg-field px-3 py-6 sm:px-6 sm:py-8">
        <ProductCover product={product} className="w-full max-w-36 text-[clamp(.8rem,3.25vw,1.5rem)] shadow-[5px_4px_0_#0d0b0b]" />
      </div>
      <div className="flex flex-1 flex-col p-3 sm:p-4">
        <p className="text-xs font-bold tracking-wider text-muted uppercase">{product.genre} / Paperback</p>
        <h3 className="mt-1 text-base leading-tight font-bold sm:text-lg">
          {product.title}<span className="block font-normal text-muted">Vol. {product.volume}</span>
        </h3>
        <div className="mt-auto flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1 pt-4">
          <p className="text-lg font-bold tabular-nums">{formatPrice(product.price)}</p>
          <p className="text-sm text-muted">
            <span aria-hidden="true" className="me-1 text-[#ebba72]">★</span>
            <span className="sr-only">Sample rating: </span>{product.rating.toFixed(1)}<span className="sr-only"> out of 5</span>
          </p>
        </div>
        <button type="button" onClick={onAdd} disabled={quantity >= 99}
          aria-label={`Add to cart: ${product.title}, volume ${product.volume}`}
          className="mt-3 inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-sm border border-field-border px-2 text-sm font-bold hover:border-link hover:bg-action-hover disabled:cursor-default disabled:opacity-50">
          <StoreIcon name="plus" className="size-4 shrink-0" /> Add to cart{quantity > 0 && ` (${quantity})`}
        </button>
      </div>
    </article>
  )
}
