import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import formatPrice from '../../manga/formatPrice.js'
import { getAdminOrderCounts, getAdminOrders } from '../../orders/services/orderService.js'
import OrderStatusBadge from '../../orders/components/OrderStatusBadge.jsx'

const statuses = ['pending', 'placed', 'processing', 'shipped', 'delivered', 'completed', 'cancelled']

export default function OrdersPage() {
  const [counts, setCounts] = useState(null)
  const [items, setItems] = useState([])
  const [cursors, setCursors] = useState([null])
  const [page, setPage] = useState(0)
  const [status, setStatus] = useState('')
  const [search, setSearch] = useState('')
  const [term, setTerm] = useState('')
  const [direction, setDirection] = useState('desc')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const cursor = cursors[page]

  useEffect(() => {
    let active = true
    getAdminOrderCounts().then((data) => { if (active) setCounts(data) }, () => { if (active) setError('Could not load order counts.') })
    return () => { active = false }
  }, [])
  useEffect(() => {
    let active = true
    getAdminOrders({ status, search: term, direction, cursor }).then((result) => {
      if (!active) return
      setItems(result.items)
      if (result.cursor && result.items.length === 10) setCursors((current) => [...current.slice(0, page + 1), result.cursor])
      setError('')
    }, () => { if (active) setError('Could not load orders. Check Firestore indexes and admin permissions.') })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [status, term, direction, page, cursor])

  function reset(next = {}) {
    if ('status' in next) setStatus(next.status)
    if ('term' in next) setTerm(next.term)
    if ('direction' in next) setDirection(next.direction)
    setCursors([null])
    setPage(0)
    setLoading(true)
  }
  return <div>
    <div className="mb-7"><h1 className="text-2xl font-semibold">Orders</h1><p className="mt-1 text-sm text-muted">Manage demo Cash on Delivery orders.</p></div>
    <dl className="mb-7 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{[['Total orders', counts?.total], ['Pending orders', counts?.pending], ['Processing orders', counts?.processing], ['Completed orders', counts?.completed]].map(([label, value]) =>
      <div key={label} className="rounded-xl border border-border bg-surface p-5"><dt className="text-sm text-muted">{label}</dt><dd className="mt-3 text-3xl font-semibold tabular-nums">{value ?? '—'}</dd></div>)}</dl>
    <section className="rounded-xl border border-border bg-surface p-5">
      <div className="mb-5 flex flex-wrap gap-3">
        <form onSubmit={(event) => { event.preventDefault(); reset({ term: search.trim() }) }} className="flex min-w-0 flex-1 gap-2">
          <label htmlFor="order-search" className="sr-only">Search order ID or customer name</label>
          <input id="order-search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Order ID or customer name" className="min-h-11 min-w-0 flex-1 rounded-md border border-border bg-field px-3" />
          <button type="submit" className="min-h-11 rounded-md bg-action px-4 font-medium">Search</button>
        </form>
        <label className="flex items-center gap-2 text-sm text-muted">Status <select value={status} onChange={(event) => reset({ status: event.target.value })} className="min-h-11 rounded-md border border-border bg-field px-3 text-foreground">
          <option value="">All</option>{statuses.map((value) => <option key={value} value={value}>{value}</option>)}</select></label>
        <label className="flex items-center gap-2 text-sm text-muted">Date <select value={direction} onChange={(event) => reset({ direction: event.target.value })} className="min-h-11 rounded-md border border-border bg-field px-3 text-foreground">
          <option value="desc">Newest</option><option value="asc">Oldest</option></select></label>
      </div>
      {error && <p role="alert" className="mb-4 text-sm text-link">{error}</p>}
      {loading ? <p role="status" className="py-8 text-muted">Loading orders…</p>
        : items.length ? <div className="overflow-x-auto"><table className="w-full min-w-[48rem] text-left text-sm"><thead className="border-b border-border text-muted"><tr>{['Order ID', 'Customer', 'Date', 'Items', 'Total', 'Payment', 'Status', ''].map((heading) => <th key={heading} className="px-3 py-3 font-medium">{heading}</th>)}</tr></thead>
          <tbody className="divide-y divide-border">{items.map((order) => <tr key={order.id}>
            <td className="px-3 py-3 font-mono text-xs">{order.id.slice(0, 12)}…</td><td className="px-3 py-3">{order.contact?.firstName} {order.contact?.lastName}</td>
            <td className="px-3 py-3">{order.createdAt?.toDate().toLocaleDateString('en-PH') || '—'}</td>
            <td className="px-3 py-3">{order.items?.reduce((sum, item) => sum + item.quantity, 0)}</td>
            <td className="px-3 py-3">{formatPrice(order.total)}</td><td className="px-3 py-3">COD (demo)</td>
            <td className="px-3 py-3"><OrderStatusBadge status={order.status} /></td><td className="px-3 py-3"><Link className="text-link underline" to={`/admin/orders/${order.id}`}>View</Link></td>
          </tr>)}</tbody></table></div> : <p className="py-8 text-muted">No orders match these filters.</p>}
      <div className="mt-5 flex gap-3">
        <button type="button" disabled={page === 0 || loading} onClick={() => { setPage(page - 1); setLoading(true) }} className="min-h-11 rounded-md border border-border px-4 disabled:opacity-40">Previous</button>
        <span className="self-center text-sm text-muted">Page {page + 1}</span>
        <button type="button" disabled={items.length < 10 || !cursors[page + 1] || loading} onClick={() => { setPage(page + 1); setLoading(true) }} className="min-h-11 rounded-md border border-border px-4 disabled:opacity-40">Next</button>
      </div>
    </section>
  </div>
}
