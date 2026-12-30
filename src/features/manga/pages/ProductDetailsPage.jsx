import { useEffect, useState } from 'react'
import { Helmet } from 'react-helmet'
import { Link, useLocation, useNavigate, useParams } from 'react-router'
import Skeleton from '../../../components/ui/Skeleton.jsx'
import { useAuth } from '../../auth/context/useAuth.js'
import ProductCover, { CoverBackdrop } from '../components/ProductCover.jsx'
import StoreIcon from '../components/StoreIcon.jsx'
import formatPrice from '../formatPrice.js'
import { getActiveProductById } from '../../products/services/productService.js'

const actionClass = 'inline-flex min-h-11 items-center justify-center rounded-sm bg-action px-4 font-bold hover:bg-action-hover disabled:opacity-50'
const quantityClass = 'grid size-11 place-items-center rounded-sm border border-field-border hover:bg-field disabled:opacity-50'

export default function ProductDetailsPage() {
  const { id } = useParams()
  const location = useLocation()
  const navigate = useNavigate()
  const { user, items, addToCart } = useAuth()
  const [state, setState] = useState({ id: '', product: null, error: '' })
  const [quantity, setQuantity] = useState(1)
  useEffect(() => {
    let active = true
    getActiveProductById(id).then(
      (product) => { if (active) setState({ id, product, error: product ? '' : 'This product is unavailable.' }) },
      (error) => { if (active) setState({ id, product: null, error: error.message }) },
    )
    return () => { active = false }
  }, [id])

  const product = state.product
  const inCart = items.find((item) => item.product.id === id)?.quantity ?? 0
  const available = Math.max(0, (product?.stock ?? 0) - inCart)
  const selected = Math.min(quantity, available)
  const manga = product ? { ...product, authors: product.author ? [product.author] : [] } : null

  function add() {
    if (!product || !selected) return
    if (!user) {
      navigate('/sign-in', { state: {
        from: location.pathname + location.search,
        browsing: location.state?.browsing,
        intent: { type: 'add-to-cart', productId: product.id, quantity: selected, title: product.title },
      } })
    } else if (addToCart(product, selected, product.title)) setQuantity(1)
  }

  return (
    <>
      <Helmet><title>{product?.title || 'Product'} | Benko</title></Helmet>
      <header className="border-t-2 border-b border-t-accent border-b-border bg-surface">
        <div className="mx-auto max-w-7xl px-4 py-3 sm:px-8"><Link to="/" aria-label="Benko home" className="inline-flex min-h-11 items-center font-display text-[clamp(2rem,4vw,2.5rem)] font-extrabold uppercase">BENKO<span className="text-accent">.</span></Link></div>
      </header>
      <main className="mx-auto max-w-7xl px-4 pt-4 pb-12 sm:px-8 sm:pt-6">
        <nav aria-label="Breadcrumb" className="mb-4 text-sm text-muted"><Link to="/" className="inline-flex min-h-11 items-center hover:text-link">Home</Link><span aria-hidden="true" className="mx-2">/</span>{product?.title || 'Product'}</nav>
        {state.id !== id ? <div role="status" className="grid gap-6 md:grid-cols-2"><Skeleton className="aspect-[2/3] max-w-72" /><Skeleton className="h-12 w-3/4" /></div>
          : !product ? <section role="alert" className="rounded-sm border border-border bg-surface p-5"><h1 className="font-display text-3xl font-bold">Product unavailable</h1><p className="mt-2 text-muted">{state.error}</p><Link to="/" className="mt-4 inline-flex min-h-11 items-center font-bold text-link underline">Back to storefront</Link></section>
            : <div className="grid items-start gap-6 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:gap-8 lg:gap-12">
              <figure className="relative isolate grid content-center justify-items-center overflow-hidden rounded-sm border border-border bg-field p-4 sm:p-6">
                <CoverBackdrop manga={manga} size={512} />
                <div aria-hidden="true" className="absolute inset-0 bg-background/55" />
                <ProductCover manga={manga} size={512} className="relative z-[1] w-full max-w-72 sm:max-w-80" />
              </figure>
              <div><h1 className="font-display text-4xl font-bold sm:text-5xl">{product.title}</h1><p className="mt-3 text-muted">By {product.author}</p>
                <div className="mt-6 max-w-xl space-y-4 rounded-sm border border-border bg-surface p-4 sm:p-5">
                  <p className="text-3xl font-bold tabular-nums">{formatPrice(product.price)}</p>
                  <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm"><dt className="text-muted">Volume</dt><dd>{product.volume}</dd><dt className="text-muted">Edition</dt><dd>{product.edition}</dd><dt className="text-muted">Availability</dt><dd>{product.stock ? `${product.stock} in stock` : 'Out of stock'}</dd></dl>
                  <div className="grid gap-3 border-t border-border pt-4 sm:grid-cols-[auto_minmax(0,1fr)] sm:items-end"><div><p className="mb-1 text-xs font-bold text-muted uppercase">Quantity</p><div className="flex items-center gap-2"><button type="button" className={quantityClass} disabled={selected <= 1} onClick={() => setQuantity(selected - 1)}><StoreIcon name="minus" /></button><output className="min-w-6 text-center">{selected}</output><button type="button" className={quantityClass} disabled={selected >= available} onClick={() => setQuantity(selected + 1)}><StoreIcon name="plus" /></button></div></div><button type="button" className={`${actionClass} gap-2`} disabled={!selected} onClick={add}><StoreIcon name="bag" className="size-4" />{selected ? 'Add to cart' : product.stock ? 'Stock limit reached' : 'Out of stock'}</button></div>
                  {inCart > 0 && <Link to="/cart" className="inline-flex min-h-11 items-center font-bold text-link underline">View cart ({inCart} in cart)</Link>}
                </div>
              </div>
            </div>}
        {product?.description && <section className="mt-8 border-t border-border pt-6"><h2 className="font-display text-3xl font-bold text-accent uppercase">Description</h2><p className="mt-3 max-w-prose whitespace-pre-line text-muted">{product.description}</p></section>}
      </main>
    </>
  )
}
