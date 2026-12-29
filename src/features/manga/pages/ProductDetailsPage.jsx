import { useEffect, useState } from 'react'
import { Helmet } from 'react-helmet'
import { Link, useLocation, useNavigate, useParams } from 'react-router'
import Skeleton from '../../../components/ui/Skeleton.jsx'
import { useAuth } from '../../auth/context/useAuth.js'
import ProductCover, { CoverBackdrop } from '../components/ProductCover.jsx'
import StoreIcon from '../components/StoreIcon.jsx'
import formatPrice from '../formatPrice.js'
import { getProduct } from '../products.js'
import { findCachedManga, getMangaDetails } from '../services/mangaDex.js'

const actionClass = 'inline-flex min-h-11 items-center justify-center rounded-sm bg-action px-4 font-bold hover:bg-action-hover disabled:opacity-50'
const quantityClass = 'grid size-11 place-items-center rounded-sm border border-field-border hover:bg-field disabled:opacity-50'
const detailsGrid = 'grid items-start gap-6 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:gap-8 lg:gap-12'

function ProductDetails({ manga, browsing }) {
  const { user, items, addToCart } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [quantity, setQuantity] = useState(1)
  const product = getProduct(manga.id)
  const inCart = items.find((item) => item.product.id === product?.id)?.quantity ?? 0
  const available = Math.max(0, (product?.stock ?? 0) - inCart)
  const selectedQuantity = Math.min(quantity, available)

  function handleAddToCart() {
    if (!selectedQuantity) return
    if (!user) {
      navigate('/sign-in', {
        state: {
          from: location.pathname + location.search,
          browsing,
          intent: { type: 'add-to-cart', productId: product.id, quantity: selectedQuantity, title: manga.title },
        },
      })
      return
    }

    if (addToCart(product, selectedQuantity, manga.title)) setQuantity(1)
  }

  return (
    <>
      <div className={detailsGrid}>
        <figure className="relative isolate grid content-center justify-items-center gap-3 overflow-hidden rounded-sm border border-border bg-field p-5 sm:p-8">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
            <CoverBackdrop manga={manga} size={512} />
            <div className="absolute inset-0 bg-background/65" />
          </div>
          <ProductCover manga={manga} size={512} className="w-full max-w-64 sm:max-w-72" />
          {manga.cover && <figcaption className="text-center text-xs text-muted">MangaDex series cover. Exact physical edition not verified.</figcaption>}
        </figure>
        <div className="min-w-0">
          <h1 className="max-w-[24ch] font-display text-4xl leading-none font-bold wrap-anywhere sm:text-5xl">{manga.title}</h1>
          {manga.authors.length > 0 && <p className="mt-3 text-muted wrap-anywhere">By {manga.authors.join(', ')}</p>}
          {manga.genres.length > 0 && (
            <ul aria-label="Genres" className="mt-4 flex flex-wrap gap-2">
              {manga.genres.map((genre) => (
                <li key={genre} className="rounded-sm border border-border px-2 py-1 text-xs font-bold tracking-wide text-muted uppercase">{genre}</li>
              ))}
            </ul>
          )}
          {product ? (
            <div className="mt-6 max-w-xl space-y-4 rounded-sm border border-border bg-surface p-4 sm:p-5">
              <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1 text-3xl font-bold tabular-nums">{formatPrice(product.price)}
                {product.demo && <span className="text-sm font-normal text-muted">Sample price</span>}
              </p>
              {product.demo ? <p className="text-sm text-muted">Physical edition and stock aren’t verified.</p> : (
                <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
                  <dt className="text-muted">Volume</dt><dd>{product.volume}</dd>
                  <dt className="text-muted">Edition</dt><dd>{product.edition}</dd>
                  <dt className="text-muted">Availability</dt><dd>{product.stock ? `${product.stock} in stock` : 'Out of stock'}</dd>
                </dl>
              )}
              <div className="grid gap-3 border-t border-border pt-4 sm:grid-cols-[auto_minmax(0,1fr)] sm:items-end">
                <div>
                  <p id="quantity-label" className="mb-1 text-xs font-bold tracking-wide text-muted uppercase">Quantity</p>
                  <div className="flex items-center gap-2" role="group" aria-labelledby="quantity-label">
                    <button type="button" className={quantityClass} aria-label="Decrease quantity" disabled={selectedQuantity <= 1}
                      onClick={() => setQuantity(selectedQuantity - 1)}><StoreIcon name="minus" /></button>
                    <output className="min-w-6 text-center tabular-nums" aria-label="Selected quantity">{selectedQuantity}</output>
                    <button type="button" className={quantityClass} aria-label="Increase quantity" disabled={selectedQuantity >= available}
                      onClick={() => setQuantity(selectedQuantity + 1)}><StoreIcon name="plus" /></button>
                  </div>
                </div>
                <button type="button" className={`${actionClass} gap-2`} disabled={!selectedQuantity} onClick={handleAddToCart}>
                  <StoreIcon name="bag" className="size-4 shrink-0" />
                  {selectedQuantity ? 'Add to cart' : product.stock ? 'Stock limit reached' : 'Out of stock'}
                </button>
              </div>
              {inCart > 0 && <Link to="/cart" className="inline-flex min-h-11 items-center font-bold text-link underline underline-offset-4">View cart ({inCart} in cart)</Link>}
            </div>
          ) : <p className="mt-6 text-muted">No physical edition listed.</p>}
        </div>
      </div>
      <section className="mt-8 border-t border-border pt-6 sm:mt-12" aria-labelledby="synopsis-heading">
        <h2 id="synopsis-heading" className="font-display text-3xl font-bold text-accent uppercase">Synopsis</h2>
        <p className="mt-3 max-w-prose leading-relaxed whitespace-pre-line wrap-anywhere text-muted">
          {manga.description || 'No description is available.'}
        </p>
      </section>
    </>
  )
}

export default function ProductDetailsPage() {
  const { id } = useParams()
  const { state } = useLocation()
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState(null)
  const cached = findCachedManga(id)
  const settled = result?.id === id && result.attempt === attempt ? result : null
  const manga = cached ?? settled?.manga
  const loading = !manga && !settled
  const browsing = state?.browsing

  useEffect(() => {
    if (cached) return
    let current = true
    getMangaDetails(id).then(
      (entry) => { if (current) setResult({ id, attempt, manga: entry }) },
      (error) => { if (current) setResult({ id, attempt, error: error.message }) },
    )
    return () => { current = false }
  }, [id, attempt, cached])

  return (
    <>
      <Helmet>
        <title>{manga?.title ? `${manga.title} | Benko` : 'Manga details | Benko'}</title>
        <meta name="description" content={manga?.description.slice(0, 160) || 'Explore physical manga at Benko.'} />
      </Helmet>
      <header className="border-t-2 border-b border-t-accent border-b-border bg-surface">
        <div className="mx-auto max-w-7xl px-4 py-3 sm:px-8">
          <Link to="/" aria-label="Benko home"
            className="inline-flex min-h-11 items-center font-display text-[clamp(2rem,4vw,2.5rem)] leading-none font-extrabold uppercase tracking-[.02em]">
            BENKO<span className="text-accent">.</span>
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 pt-4 pb-12 sm:px-8 sm:pt-6">
        <nav aria-label="Breadcrumb" className="mb-4 sm:mb-6">
          <ol className="flex items-baseline gap-x-2 text-sm text-muted">
            <li className="shrink-0"><Link to="/" className="inline-flex min-h-11 items-center hover:text-link">Home</Link></li>
            <li className="shrink-0"><span aria-hidden="true" className="me-2">/</span><Link to="/#catalog" state={{ browsing }}
              className="inline-flex min-h-11 items-center hover:text-link">Products</Link></li>
            <li aria-current="page" className="min-w-0 truncate text-foreground"><span aria-hidden="true" className="me-2">/</span>{manga?.title ?? 'Manga details'}</li>
          </ol>
        </nav>
        {loading ? (
          <div role="status" className={detailsGrid}>
            <span className="sr-only">Loading manga details…</span>
            <div className="rounded-sm border border-border bg-field p-5 sm:p-8">
              <Skeleton className="mx-auto aspect-[2/3] w-full max-w-64 sm:max-w-72" />
            </div>
            <div className="space-y-4">
              <Skeleton className="h-10 w-4/5" />
              <Skeleton className="h-5 w-1/2" />
              <Skeleton className="h-11 w-40" />
            </div>
          </div>
        ) : manga ? <ProductDetails key={manga.id} manga={manga} browsing={browsing} /> : (
          <section className="rounded-sm border border-border bg-surface p-5">
            <h1 className="font-display text-3xl font-bold">{settled.error ? 'Could not load manga details' : 'Manga not found'}</h1>
            <p className="mt-2 text-muted">{settled.error || 'This manga listing is unavailable.'}</p>
            {settled.error && <button type="button" className={`${actionClass} mt-4`} onClick={() => setAttempt((value) => value + 1)}>Try again</button>}
          </section>
        )}
      </main>
    </>
  )
}
