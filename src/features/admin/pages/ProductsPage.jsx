import { useEffect, useRef, useState } from 'react'
import { Helmet } from 'react-helmet'
import { Link, useNavigate } from 'react-router'
import { toast } from 'sonner'
import ProductFilters from '../components/ProductFilters.jsx'
import ProductPagination from '../components/ProductPagination.jsx'
import ProductTable from '../components/ProductTable.jsx'
import useAdminProducts from '../hooks/useAdminProducts.js'
import productErrorMessage from '../productErrorMessage.js'
import { archiveProduct } from '../../products/services/productService.js'

export default function ProductsPage() {
  const navigate = useNavigate()
  const dialog = useRef(null)
  const [search, setSearch] = useState('')
  const [genre, setGenre] = useState('')
  const [status, setStatus] = useState('')
  const [debounced, setDebounced] = useState({ search: '', genre: '' })
  const [page, setPage] = useState(1)
  const [archiving, setArchiving] = useState(null)
  const [saving, setSaving] = useState(false)
  const [archiveError, setArchiveError] = useState('')
  const result = useAdminProducts(debounced.search, debounced.genre, status, page)
  const waiting = search !== debounced.search || genre !== debounced.genre
  const loading = result.loading || waiting

  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced({ search, genre }), 350)
    return () => window.clearTimeout(timer)
  }, [search, genre])

  function updateFilter(setter, value) {
    setter(value)
    setPage(1)
  }

  function confirmArchive(product) {
    setArchiving(product)
    setArchiveError('')
    dialog.current?.showModal()
  }

  async function handleArchive() {
    if (!archiving || saving) return
    setSaving(true)
    setArchiveError('')
    try {
      await archiveProduct(archiving.id)
      dialog.current?.close()
      setArchiving(null)
      setPage(1)
      result.refresh()
      toast.success('Product archived.', { toasterId: 'storefront' })
    } catch (error) {
      setArchiveError(productErrorMessage(error))
      toast.error('Could not archive the product.', { toasterId: 'storefront' })
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <Helmet><title>Products | BENKO Admin</title></Helmet>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-border pb-6">
        <div>
          <p className="mb-2 text-xs font-bold tracking-[.18em] text-accent uppercase">Inventory / Products</p>
          <h1 className="font-display text-4xl leading-none font-bold uppercase sm:text-5xl">Products</h1>
          <p className="mt-3 max-w-prose text-muted">Manage physical volumes, editions, prices and availability.</p>
        </div>
        <Link to="/admin/products/new" className="inline-flex min-h-11 items-center gap-2 rounded-sm bg-action px-4 text-sm font-bold hover:bg-action-hover">
          <span aria-hidden="true" className="font-display text-xl leading-none">+</span>Add Product
        </Link>
      </div>
      <section aria-label="Product inventory" className="rounded-sm border border-border bg-surface">
        <div className="px-4 pt-5 sm:px-5">
          <ProductFilters search={search} genre={genre} status={status}
            onSearch={(value) => updateFilter(setSearch, value)}
            onGenre={(value) => updateFilter(setGenre, value)}
            onStatus={(value) => updateFilter(setStatus, value)} />
        </div>
        {result.error && !loading && (
          <div role="alert" className="mx-4 mt-4 border-s-2 border-accent bg-field p-4 sm:mx-5">
            <p>{result.error}</p>
            <button type="button" onClick={result.refresh} className="mt-2 min-h-11 font-bold text-link underline">Try again</button>
          </div>
        )}
        <p className="px-4 pt-3 text-xs text-muted xl:hidden sm:px-5">Scroll the table sideways to see every column.</p>
        <ProductTable products={result.error || loading ? [] : result.items} loading={loading}
          emptyMessage={result.error ? 'Product data is unavailable.'
            : search || genre || status ? 'No products match these filters.' : 'No products yet. Add your first physical volume.'}
          onView={(product) => navigate(`/admin/products/${product.id}`)}
          onArchive={confirmArchive} />
        <ProductPagination page={page} total={result.error ? null : result.total} connected
          loading={loading} onPageChange={setPage} />
      </section>
      <dialog ref={dialog} onClose={() => setArchiving(null)} onCancel={(event) => { if (saving) event.preventDefault() }} aria-labelledby="archive-title"
        className="m-auto w-[min(92vw,28rem)] rounded-sm border border-border bg-surface p-6 text-foreground backdrop:bg-black/75">
        <h2 id="archive-title" className="font-display text-2xl font-bold uppercase">Archive product?</h2>
        <p className="mt-3 text-muted">“{archiving?.title}” will be hidden from the storefront. Its SKU stays reserved and you can edit it later.</p>
        {archiveError && <p role="alert" className="mt-3 text-link">{archiveError}</p>}
        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <button type="button" disabled={saving} onClick={() => dialog.current?.close()}
            className="min-h-11 rounded-sm border border-field-border px-4 font-bold disabled:opacity-50">Cancel</button>
          <button type="button" disabled={saving} onClick={handleArchive}
            className="min-h-11 rounded-sm bg-action px-4 font-bold hover:bg-action-hover disabled:opacity-50">
            {saving ? 'Archiving…' : 'Archive product'}
          </button>
        </div>
      </dialog>
    </>
  )
}
