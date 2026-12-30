import { useState } from 'react'
import { Helmet } from 'react-helmet'
import { Link } from 'react-router'
import ProductFilters from '../components/ProductFilters.jsx'
import ProductPagination, { adminPageSize } from '../components/ProductPagination.jsx'
import ProductTable from '../components/ProductTable.jsx'

export default function ProductsPage({
  products = [], availableGenres = [], connected = false, loading = false, error = '',
  onRetry, onView, onArchive,
}) {
  const [search, setSearch] = useState('')
  const [genre, setGenre] = useState('')
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)
  const term = search.trim().toLowerCase()
  // Phase 2 prepares the UI with no inventory; Phase 3 will move filtering and paging into Firestore queries.
  const matching = products.filter((product) =>
    (!term || product.title?.toLowerCase().startsWith(term) || product.sku?.toLowerCase().startsWith(term))
    && (!genre || product.genres?.includes(genre))
    && (!status || product.status === status))
  const visible = matching.slice((page - 1) * adminPageSize, page * adminPageSize)
  const emptyMessage = connected
    ? term || genre || status ? 'No products match these filters.' : 'No products yet. Add your first physical volume.'
    : 'Inventory is not connected yet. Product records will appear here in Phase 3.'

  function updateFilter(setter, value) {
    setter(value)
    setPage(1)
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
      {!connected && (
        <p role="status" className="mb-6 border-s-2 border-accent bg-surface px-4 py-3 text-sm text-muted">
          Admin UI preview. Firestore product listing and actions are not connected yet; no inventory data is shown.
        </p>
      )}
      <section aria-label="Product inventory" className="rounded-sm border border-border bg-surface">
        <div className="px-4 pt-5 sm:px-5">
          <ProductFilters search={search} genre={genre} status={status} genres={availableGenres}
            onSearch={(value) => updateFilter(setSearch, value)}
            onGenre={(value) => updateFilter(setGenre, value)}
            onStatus={(value) => updateFilter(setStatus, value)} />
        </div>
        {error && (
          <div role="alert" className="mx-4 mt-4 border-s-2 border-accent bg-field p-4 sm:mx-5">
            <p>Products could not be loaded. {error}</p>
            {onRetry && <button type="button" onClick={onRetry} className="mt-2 min-h-11 font-bold text-link underline">Try again</button>}
          </div>
        )}
        <p className="px-4 pt-3 text-xs text-muted xl:hidden sm:px-5">Scroll the table sideways to see every column.</p>
        <ProductTable products={error ? [] : visible} loading={loading && !error}
          emptyMessage={error ? 'Product data is unavailable.' : emptyMessage} onView={onView} onArchive={onArchive} />
        <ProductPagination page={page} total={connected ? matching.length : null} connected={connected}
          loading={loading} onPageChange={setPage} />
      </section>
    </>
  )
}
