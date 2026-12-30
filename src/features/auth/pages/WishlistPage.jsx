import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { useAuth } from '../context/useAuth.js'
import { getActiveProductById } from '../../products/services/productService.js'
import CatalogCard from '../../manga/components/CatalogCard.jsx'
import { toast } from 'sonner'

export default function WishlistPage() {
  const { wishlistIds, wishlistLoading, wishlistError, items, addToCart, toggleWishlist } = useAuth()
  const [state, setState] = useState({ key: '', products: [], error: '' })
  const key = wishlistIds.join('|')
  useEffect(() => {
    let active = true
    Promise.all(wishlistIds.map((id) => getActiveProductById(id))).then(
      (products) => { if (active) setState({ key, products: products.filter(Boolean), error: '' }) },
      () => { if (active) setState({ key, products: [], error: 'Could not load saved products.' }) },
    )
    return () => { active = false }
  }, [key, wishlistIds])
  return <section className="space-y-5">
    <h2 className="text-xl font-semibold">Wishlist</h2>
    {wishlistError || state.error ? <p role="alert">{wishlistError || state.error}</p> : null}
    {wishlistLoading || state.key !== key ? <p role="status">Loading wishlist…</p>
      : !wishlistIds.length ? <p className="text-muted">No saved products yet. <Link className="text-link underline" to="/">Explore manga</Link></p>
        : <><ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {state.products.map((product) => <li key={product.id}><CatalogCard manga={{ ...product, authors: product.author ? [product.author] : [] }}
              product={product} quantity={items.find((item) => item.product.id === product.id)?.quantity ?? 0}
              onAdd={() => addToCart(product, 1, product.title)} /></li>)}
          </ul>{wishlistIds.filter((id) => !state.products.some((product) => product.id === id)).map((id) =>
            <div key={id} className="flex items-center justify-between gap-3 rounded-md border border-border bg-surface p-3">
              <p className="text-sm text-muted">A saved product is no longer available.</p>
              <button type="button" className="min-h-11 text-link underline" onClick={() => toggleWishlist(id).catch(() => toast.error('Could not remove this item.', { toasterId: 'storefront' }))}>Remove</button>
            </div>)}</>}
  </section>
}
