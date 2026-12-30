import ProductCover from '../../manga/components/ProductCover.jsx'
import StoreIcon from '../../manga/components/StoreIcon.jsx'
import formatPrice from '../../manga/formatPrice.js'

const quantityButton = 'motion-press grid size-10 place-items-center rounded-md border border-border hover:bg-field disabled:cursor-not-allowed disabled:opacity-40'

export default function CartItem({ entry, onQuantityChange }) {
  const { product, quantity, title, id } = entry
  if (!product) return <li className="py-5 text-sm text-muted">Product {title || id} is unavailable. Remove it to continue.
    <button type="button" className="ms-3 text-link underline" onClick={() => onQuantityChange(entry, -quantity)}>Remove</button>
  </li>
  return <li className="flex min-w-0 gap-4 py-5 sm:gap-5">
    <ProductCover manga={product} className="w-16 shrink-0 sm:w-20" />
    <div className="min-w-0 flex-1">
      <div className="flex min-w-0 justify-between gap-3">
        <div className="min-w-0"><h3 className="font-semibold break-words">{product.title}</h3>
          <p className="mt-1 text-sm text-muted">Vol. {product.volume} · {product.edition}</p>
          {product.author && <p className="text-sm text-muted">{product.author}</p>}
        </div>
        <button type="button" className="motion-press grid size-11 shrink-0 place-items-center rounded-md text-muted hover:bg-field hover:text-foreground"
          aria-label={`Remove ${product.title}`} onClick={() => onQuantityChange(product, -quantity)}><StoreIcon name="close" className="size-4" /></button>
      </div>
      <p className="mt-1 text-sm text-muted">Unit price: {formatPrice(product.price)}</p>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button type="button" className={quantityButton} aria-label={`Decrease quantity of ${product.title}`} disabled={quantity <= 1} onClick={() => onQuantityChange(product, -1)}><StoreIcon name="minus" className="size-4" /></button>
          <output aria-label="Quantity" className="min-w-5 text-center tabular-nums">{quantity}</output>
          <button type="button" className={quantityButton} aria-label={`Increase quantity of ${product.title}`} disabled={quantity >= product.stock} onClick={() => onQuantityChange(product, 1)}><StoreIcon name="plus" className="size-4" /></button>
        </div>
        <strong className="font-semibold text-accent tabular-nums">{formatPrice(product.price * quantity)}</strong>
      </div>
      {quantity > product.stock && <p role="alert" className="mt-2 text-sm text-link">Only {product.stock} available. Reduce quantity or remove this item.</p>}
    </div>
  </li>
}
