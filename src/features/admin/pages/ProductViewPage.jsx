import { useEffect, useState } from 'react'
import { Helmet } from 'react-helmet'
import { Link, useParams } from 'react-router'
import Skeleton from '../../../components/ui/Skeleton.jsx'
import formatPrice from '../../manga/formatPrice.js'
import { getProductById } from '../../products/services/productService.js'
import productErrorMessage from '../productErrorMessage.js'

export default function ProductViewPage() {
  const { id } = useParams()
  const [state, setState] = useState({ id: '', product: null, error: '' })
  const [failedImage, setFailedImage] = useState('')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let active = true
    getProductById(id).then(
      (product) => { if (active) setState({ id, product, error: product ? '' : 'Product not found.' }) },
      (error) => { if (active) setState({ id, product: null, error: productErrorMessage(error) }) },
    )
    return () => { active = false }
  }, [id, attempt])

  const loading = state.id !== id
  const product = state.product
  return (
    <>
      <Helmet><title>{product?.title || 'Product'} | BENKO Admin</title></Helmet>
      <p className="mb-2 text-xs font-bold tracking-[.18em] text-accent uppercase">Inventory / Products</p>
      {loading ? <div role="status"><p>Loading product…</p><Skeleton className="mt-5 h-60 w-full" /></div>
        : state.error ? (
          <div role="alert">
            <h1 className="font-display text-4xl font-bold uppercase">Cannot open product</h1>
            <p className="mt-3 text-muted">{state.error}</p>
            <button type="button" onClick={() => { setState({ id: '', product: null, error: '' }); setAttempt((value) => value + 1) }}
              className="mt-4 min-h-11 font-bold text-link underline">Try again</button>
          </div>
        ) : (
          <>
            <div className="mb-7 flex flex-wrap items-end justify-between gap-4 border-b border-border pb-6">
              <div>
                <h1 className="font-display text-4xl font-bold uppercase sm:text-5xl">{product.title}</h1>
                <p className="mt-2 text-muted">Volume {product.volume} · {product.edition}</p>
              </div>
              <Link to={`/admin/products/${id}/edit`} className="inline-flex min-h-11 items-center rounded-sm bg-action px-5 font-bold hover:bg-action-hover">Edit product</Link>
            </div>
            <div className="grid gap-6 md:grid-cols-[12rem_minmax(0,1fr)]">
              <div className="grid aspect-[2/3] w-full max-w-48 place-items-center overflow-hidden border border-border bg-field text-muted">
                {product.imageUrl && failedImage !== product.imageUrl
                  ? <img src={product.imageUrl} alt={`Cover of ${product.title}`} onError={() => setFailedImage(product.imageUrl)}
                    className="h-full w-full object-contain" />
                  : <span>No cover</span>}
              </div>
              <dl className="grid h-fit gap-x-6 gap-y-3 text-sm sm:grid-cols-[8rem_1fr]">
                {[
                  ['SKU', product.sku], ['Author', product.author], ['Price', formatPrice(product.price)],
                  ['Stock', String(product.stock)], ['Status', product.status],
                  ['Genres', product.genres.join(', ') || 'None'], ['MangaDex ID', product.mangaId || 'None'],
                ].map(([label, value]) => (
                  <div key={label} className="border-b border-border pb-3 sm:col-span-2 sm:grid sm:grid-cols-subgrid">
                    <dt className="font-bold text-muted">{label}</dt><dd className="break-words">{value}</dd>
                  </div>
                ))}
              </dl>
            </div>
            {product.description && <section className="mt-8 border-t border-border pt-6">
              <h2 className="font-display text-2xl font-bold uppercase">Description</h2>
              <p className="mt-3 max-w-prose whitespace-pre-line text-muted">{product.description}</p>
            </section>}
          </>
        )}
      <Link to="/admin/products" className="mt-7 inline-flex min-h-11 items-center font-bold text-link underline">Back to products</Link>
    </>
  )
}
