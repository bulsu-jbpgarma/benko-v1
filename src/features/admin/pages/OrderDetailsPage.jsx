import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { toast } from 'sonner'
import { Dialog } from '../../../components/ui/Dialog.jsx'
import ProductCover from '../../manga/components/ProductCover.jsx'
import formatPrice from '../../manga/formatPrice.js'
import { getOrder, updateOrderStatus } from '../../orders/services/orderService.js'

const nextStatuses = { placed: ['processing', 'cancelled'], pending: ['processing', 'cancelled'], processing: ['shipped', 'cancelled'],
  shipped: ['delivered'], delivered: ['completed'], completed: [], cancelled: [] }

export default function OrderDetailsPage() {
  const { orderId } = useParams()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [next, setNext] = useState('')
  const [confirmCancel, setConfirmCancel] = useState(false)
  useEffect(() => {
    let active = true
    getOrder(orderId).then((result) => { if (active) { setOrder(result); setNext(nextStatuses[result?.status]?.[0] || '') } },
      () => { if (active) setError('Order unavailable or access denied.') })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [orderId])
  async function changeStatus() {
    if (!next || busy) return
    if (next === 'cancelled' && !confirmCancel) { setConfirmCancel(true); return }
    setBusy(true)
    setError('')
    try {
      await updateOrderStatus(order.id, next)
      const current = await getOrder(order.id)
      setOrder(current)
      setNext(nextStatuses[current.status]?.[0] || '')
      setConfirmCancel(false)
      toast.success('Order status updated.', { toasterId: 'storefront' })
    } catch (cause) { setError(cause.message || 'Could not update order.') }
    finally { setBusy(false) }
  }
  return <div>
    <Link to="/admin/orders" className="inline-flex min-h-11 items-center text-sm text-link underline">Back to orders</Link>
    {loading ? <p role="status" className="text-muted">Loading order…</p> : !order ? <p role="alert" className="text-link">{error || 'Order not found.'}</p> : <>
      <div className="mb-7 flex flex-wrap justify-between gap-4 border-b border-border pb-5">
        <div><h1 className="break-all text-2xl font-semibold">Order #{order.id}</h1><p className="mt-1 text-sm text-muted">{order.createdAt?.toDate().toLocaleString('en-PH') || 'Date pending'} · {order.status === 'placed' ? 'pending' : order.status}</p></div>
        {nextStatuses[order.status]?.length > 0 && <div className="flex flex-wrap items-center gap-2">
          <label htmlFor="order-status" className="sr-only">Next order status</label>
          <select id="order-status" value={next} onChange={(event) => { setNext(event.target.value); setConfirmCancel(false) }} className="min-h-11 rounded-md border border-border bg-field px-3 capitalize">
            {nextStatuses[order.status].map((value) => <option key={value} value={value}>{value}</option>)}</select>
          <button type="button" onClick={changeStatus} disabled={busy} className="motion-press min-h-11 rounded-md bg-action px-4 font-medium disabled:opacity-50">{busy ? 'Updating…' : 'Update status'}</button>
        </div>}
      </div>
      {error && <p role="alert" className="mb-5 text-sm text-link">{error}</p>}
      <div className="grid gap-6 lg:grid-cols-[minmax(0,13fr)_minmax(18rem,7fr)]">
        <section className="min-w-0 rounded-xl border border-border bg-surface p-5"><h2 className="text-xl font-semibold">Products</h2>
          <ul className="mt-3 divide-y divide-border">{order.items?.map((item) => <li key={item.productId} className="flex min-w-0 items-center gap-4 py-4"><ProductCover manga={item} className="w-12 shrink-0" />
            <div className="min-w-0 flex-1"><p className="break-words font-medium">{item.title}</p><p className="text-sm text-muted">Vol. {item.volume} · {item.quantity} × {formatPrice(item.unitPrice)}</p></div><span>{formatPrice(item.lineTotal)}</span></li>)}</ul>
        </section>
        <div className="space-y-6">
          <section className="rounded-xl border border-border bg-surface p-5"><h2 className="text-xl font-semibold">Customer and shipping</h2>
            <p className="mt-3 text-sm text-muted">{order.contact?.firstName} {order.contact?.lastName}<br />{order.contact?.email}<br />{order.contact?.phone}</p>
            <address className="mt-4 border-t border-border pt-4 text-sm text-muted not-italic">{order.shippingAddress?.street || order.contact?.street}, {order.shippingAddress?.barangay || order.contact?.barangay}<br />
              {order.shippingAddress?.city || order.contact?.city}, {order.shippingAddress?.province || order.contact?.province} {order.shippingAddress?.postalCode || order.contact?.postalCode}</address>
          </section>
          <section className="rounded-xl border border-border bg-surface p-5"><h2 className="text-xl font-semibold">Order summary</h2>
            <p className="mt-2 text-sm text-muted">Cash on Delivery (demo) · {order.paymentStatus === 'unpaid' ? 'Unpaid' : order.paymentStatus}</p>
            <dl className="mt-4 space-y-2 text-sm"><div className="flex justify-between"><dt>Subtotal</dt><dd>{formatPrice(order.subtotal)}</dd></div>
              <div className="flex justify-between"><dt>Shipping</dt><dd>{formatPrice(order.shippingFee)}</dd></div>
              <div className="flex justify-between border-t border-border pt-3 font-semibold"><dt>Total</dt><dd>{formatPrice(order.total)}</dd></div></dl>
          </section>
        </div>
      </div>
      <Dialog open={confirmCancel} onOpenChange={(open) => { if (!busy) setConfirmCancel(open) }}
        title="Cancel order" description="Cancel this order and restore its inventory exactly once? This action cannot be undone.">
        <div className="flex flex-wrap justify-end gap-3 p-5"><button type="button" onClick={() => setConfirmCancel(false)} disabled={busy} className="min-h-11 px-3">Keep order</button>
          <button type="button" disabled={busy} onClick={changeStatus} className="motion-press min-h-11 rounded-md bg-action px-4 font-semibold disabled:opacity-50">{busy ? 'Cancelling…' : 'Cancel and restore stock'}</button></div>
      </Dialog>
    </>}
  </div>
}
