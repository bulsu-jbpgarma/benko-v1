import { Link } from 'react-router'
import { toast } from 'sonner'
import Toaster from '../../../components/ui/Sonner.jsx'
import formatPrice from '../formatPrice.js'
import ProductCover from './ProductCover.jsx'
import StoreIcon from './StoreIcon.jsx'

const quantityButton = 'grid size-11 place-items-center rounded-sm border border-field-border hover:bg-field disabled:cursor-default disabled:opacity-45'

export default function ShoppingCart({ dialogRef, items, onQuantityChange, onClose }) {
  const subtotal = items.reduce((sum, { product, quantity }) => sum + product.price * quantity, 0)

  function updateQuantity(product, difference, removed = false) {
    onQuantityChange(product, difference)
    toast.success(removed ? 'Removed from your cart.' : 'Cart updated.', { toasterId: 'cart', id: 'cart-update' })
  }

  return (
    <dialog ref={dialogRef} onClose={onClose} aria-labelledby="cart-heading"
      className="fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-dvh w-full max-w-md overflow-y-auto border-l border-border bg-surface text-foreground backdrop:bg-black/70">
      <Toaster id="cart" position="bottom-right" />
      <header className="flex items-center justify-between gap-4 border-b border-border p-5">
        <h2 id="cart-heading" className="font-display text-3xl font-bold uppercase">Shopping cart</h2>
        <form method="dialog">
          <button type="submit" aria-label="Close cart" className={quantityButton}><StoreIcon name="close" /></button>
        </form>
      </header>
      {items.length === 0 ? (
        <div className="p-5">
          <p className="text-muted">Your cart is empty.</p>
          <form method="dialog" className="mt-4">
            <button type="submit" className="min-h-11 rounded-sm bg-action px-4 font-bold hover:bg-action-hover">Continue shopping</button>
          </form>
        </div>
      ) : (
        <>
          <ul className="divide-y divide-border px-5">
            {items.map(({ product, quantity, manga, title: name }) => (
              <li key={product.id} className="flex items-start gap-4 py-5">
                <ProductCover manga={manga} className="w-14 shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="font-bold break-words">{name}</p>
                  <p className="text-sm text-muted">Vol. {product.volume} · {formatPrice(product.price)}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <button type="button" className={quantityButton} disabled={quantity === 1}
                      aria-label={`Decrease quantity of ${name}, volume ${product.volume}`}
                      onClick={() => updateQuantity(product, -1)}><StoreIcon name="minus" /></button>
                    <span className="min-w-5 text-center tabular-nums"><span className="sr-only">Quantity: </span>{quantity}</span>
                    <button type="button" className={quantityButton} disabled={quantity >= product.stock}
                      aria-label={`Increase quantity of ${name}, volume ${product.volume}`}
                      onClick={() => updateQuantity(product, 1)}><StoreIcon name="plus" /></button>
                    <button type="button" className="min-h-11 px-1 text-sm text-link underline"
                      aria-label={`Remove ${name}, volume ${product.volume}`}
                      onClick={() => {
                        dialogRef.current.querySelector('button').focus()
                        updateQuantity(product, -quantity, true)
                      }}>Remove</button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          <div className="border-t border-border p-5">
            <p aria-live="polite" aria-atomic="true" className="flex justify-between gap-4 font-bold">
              <span>Subtotal</span><span>{formatPrice(subtotal)}</span>
            </p>
            <p className="mt-2 text-sm text-muted">This is a sample cart. Checkout is not available yet.</p>
            <Link to="/checkout" className="mt-4 inline-flex min-h-11 items-center rounded-sm bg-action px-4 font-bold hover:bg-action-hover">
              Checkout preview
            </Link>
          </div>
        </>
      )}
    </dialog>
  )
}
