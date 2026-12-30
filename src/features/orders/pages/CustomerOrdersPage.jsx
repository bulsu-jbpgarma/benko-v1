import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import ProductCover from '../../manga/components/ProductCover.jsx'
import formatPrice from '../../manga/formatPrice.js'
import { useAuth } from '../../auth/context/useAuth.js'
import { getCustomerOrders } from '../services/orderService.js'
import OrderStatusBadge from '../components/OrderStatusBadge.jsx'

export default function CustomerOrdersPage() {
  const { user } = useAuth()
  const [state, setState] = useState({ items: [], cursor: null, loading: true, error: '' })
  useEffect(() => {
    let active = true
    getCustomerOrders(user.uid).then((page) => { if (active) setState({ ...page, loading: false, error: '' }) },
      () => { if (active) setState({ items: [], cursor: null, loading: false, error: 'Could not load orders. Check your connection or deployed indexes.' }) })
    return () => { active = false }
  }, [user.uid])
  async function more() {
    setState((current) => ({ ...current, loading: true }))
    try {
      const page = await getCustomerOrders(user.uid, state.cursor)
      setState((current) => ({ items: [...current.items, ...page.items], cursor: page.cursor, loading: false, error: '' }))
    } catch { setState((current) => ({ ...current, loading: false, error: 'Could not load more orders.' })) }
  }
  return <section><h2 className="mb-5 text-xl font-semibold">My orders</h2>
    {state.error && <p role="alert" className="mb-4 text-sm text-link">{state.error}</p>}
    {state.loading && !state.items.length ? <p role="status" className="text-muted">Loading orders…</p> : state.items.length === 0
      ? <p className="rounded-xl border border-border bg-surface p-6 text-muted">You have no orders yet.</p>
      : <ul className="space-y-4">{state.items.map((order) => <li key={order.id} className="rounded-xl border border-border bg-surface p-5">
        <div className="flex flex-wrap items-center justify-between gap-3"><div><p className="break-all font-medium">Order #{order.id}</p>
          <p className="mt-1 text-sm text-muted">{order.createdAt?.toDate().toLocaleDateString('en-PH') || 'Date pending'}</p></div>
          <OrderStatusBadge status={order.status} />
          <strong>{formatPrice(order.total)}</strong></div>
        <div className="mt-4 flex flex-wrap items-center gap-2">{order.items?.slice(0, 3).map((item) => <ProductCover key={item.productId} manga={item} className="w-10" />)}</div>
        <Link to={`/account/orders/${order.id}`} className="mt-3 inline-flex min-h-11 items-center text-link underline">View details</Link>
      </li>)}</ul>}
    {state.cursor && state.items.length % 10 === 0 && <button type="button" disabled={state.loading} onClick={more} className="mt-5 min-h-11 rounded-md border border-border px-4 disabled:opacity-50">{state.loading ? 'Loading…' : 'Load more'}</button>}
  </section>
}
