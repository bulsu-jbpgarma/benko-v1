import { Link } from 'react-router'
import Skeleton from '../../../components/ui/Skeleton.jsx'
import formatPrice from '../../manga/formatPrice.js'
import { getSavedCoverProxyUrl } from '../../manga/services/mangaMetadata.js'
import { useState } from 'react'

const headings = ['Cover', 'Product', 'Volume', 'SKU', 'Price', 'Stock', 'Status', 'Actions']
const cellClass = 'border-t border-border px-3 py-4 text-left text-sm align-middle'

function ProductThumbnail({ product }) {
  const [failedUrl, setFailedUrl] = useState('')
  const src = getSavedCoverProxyUrl(product.imageUrl, 256) || product.imageUrl
  return (
    <div className="grid aspect-[2/3] w-14 place-items-center overflow-hidden rounded-sm border border-border bg-field text-center text-xs leading-tight text-muted">
      {src && src !== failedUrl
        ? <img src={src} alt={`Cover of ${product.title}`} loading="lazy" onError={() => setFailedUrl(src)}
          className="h-full w-full object-contain" />
        : <span role="img" aria-label={`No cover for ${product.title}`}>No cover</span>}
    </div>
  )
}

function ProductActions({ product, onView, onArchive }) {
  const [open, setOpen] = useState(false)
  return (
    <details open={open} onToggle={(event) => setOpen(event.currentTarget.open)}
      onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false) }}>
      <summary className="inline-flex min-h-11 min-w-11 cursor-pointer items-center rounded-sm border border-field-border px-3 font-bold text-foreground hover:bg-field">
        Actions
      </summary>
      <div className="mt-2 grid min-w-32 gap-1 rounded-sm border border-border bg-surface p-1">
        <button type="button" disabled={!onView} onClick={() => { setOpen(false); onView?.(product) }}
          className="min-h-11 rounded-sm px-2 text-left hover:bg-field disabled:cursor-not-allowed disabled:opacity-50">View product</button>
        <Link to={`/admin/products/${product.id}/edit`} onClick={() => setOpen(false)}
          className="flex min-h-11 items-center rounded-sm px-2 hover:bg-field">Edit product</Link>
        <button type="button" disabled={!onArchive || product.status === 'archived'}
          onClick={() => { setOpen(false); onArchive?.(product) }}
          className="min-h-11 rounded-sm px-2 text-left text-link hover:bg-field disabled:cursor-not-allowed disabled:opacity-50">
          Archive product
        </button>
      </div>
    </details>
  )
}

function ProductRow({ product, onView, onArchive }) {
  const status = { active: 'Active', draft: 'Draft', archived: 'Archived' }[product.status] || 'Unknown'
  return (
    <tr>
      <td className={cellClass}><ProductThumbnail product={product} /></td>
      <th scope="row" className={`${cellClass} min-w-44 font-semibold`}>
        <span className="block max-w-56 wrap-anywhere">{product.title}</span>
        {product.edition && <span className="block text-xs font-normal text-muted">{product.edition}</span>}
      </th>
      <td className={`${cellClass} tabular-nums`}>{product.volume ?? '—'}</td>
      <td className={`${cellClass} font-mono text-xs`}>{product.sku}</td>
      <td className={`${cellClass} whitespace-nowrap tabular-nums`}>{Number.isInteger(product.price) ? formatPrice(product.price) : '—'}</td>
      <td className={`${cellClass} tabular-nums`}>{product.stock ?? '—'}</td>
      <td className={cellClass}><span className="inline-flex rounded-sm border border-border bg-field px-2 py-1 text-xs font-bold">{status}</span></td>
      <td className={cellClass}><ProductActions product={product} onView={onView} onArchive={onArchive} /></td>
    </tr>
  )
}

export default function ProductTable({ products = [], loading = false, emptyMessage, onView, onArchive }) {
  return (
    <div className="overflow-x-auto" role="region" aria-label="Product table, scroll horizontally for more columns"
      tabIndex={0} aria-busy={loading}>
      <table className="w-full min-w-[48rem] border-collapse text-left">
        <caption className="sr-only">BENKO physical manga inventory. On smaller screens, scroll horizontally to view all columns.</caption>
        <thead>
          <tr>{headings.map((heading) => (
            <th key={heading} scope="col" className="px-3 py-3 text-xs font-bold tracking-wide text-muted uppercase">{heading}</th>
          ))}</tr>
        </thead>
        <tbody>
          {loading ? Array.from({ length: 5 }, (_, index) => (
            <tr key={index} aria-hidden="true">
              <td className={cellClass}><Skeleton className="aspect-[2/3] w-14" /></td>
              <td className={cellClass}><Skeleton className="h-5 w-36" /></td>
              {Array.from({ length: 6 }, (_, cell) => <td key={cell} className={cellClass}><Skeleton className="h-5 w-14" /></td>)}
            </tr>
          )) : products.length ? products.map((product) => (
            <ProductRow key={product.id} product={product} onView={onView} onArchive={onArchive} />
          )) : (
            <tr><td colSpan={headings.length} className="border-t border-border px-4 py-14 text-center text-muted">{emptyMessage}</td></tr>
          )}
        </tbody>
      </table>
    </div>
  )
}
