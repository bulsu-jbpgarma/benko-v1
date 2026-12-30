import { useEffect, useState } from 'react'
import { Helmet } from 'react-helmet'
import { Link, useNavigate, useParams } from 'react-router'
import { useAuth } from '../../auth/context/useAuth.js'
import CheckoutProgress from '../../cart/components/CheckoutProgress.jsx'
import OrderSummary from '../../cart/components/OrderSummary.jsx'
import ProductCover from '../../manga/components/ProductCover.jsx'
import StoreHeader from '../../manga/components/StoreHeader.jsx'
import Footer from '../../manga/components/Footer.jsx'
import formatPrice from '../../manga/formatPrice.js'
import { getOrder } from '../services/orderService.js'

export default function OrderConfirmationPage() {
  const { orderId } = useParams()
  const navigate = useNavigate()
  const { itemCount } = useAuth()
  const [state, setState] = useState({ id: orderId, order: null, loading: true, error: '' })
  useEffect(() => {
    let active = true
    getOrder(orderId).then(
      (order) => { if (active) setState({ id: orderId, order, loading: false, error: '' }) },
      () => { if (active) setState({ id: orderId, order: null, loading: false, error: 'This order is unavailable or you do not have access to it.' }) },
    )
    return () => { active = false }
  }, [orderId])
  const { error } = state
  const loading = state.loading || state.id !== orderId
  const order = state.id === orderId ? state.order : null
  return <div className="flex min-h-svh flex-col">
    <Helmet><title>Order confirmation | Benko</title></Helmet>
    <StoreHeader manga={[]} itemCount={itemCount} onOpenCart={() => navigate('/cart')} onOpenSearch={() => navigate('/', { state: { openSearch: true } })} />
    <main id="main-content" className="store-container flex-1 py-8 sm:py-12">
      <CheckoutProgress current="Confirmation" />
      {loading ? <p role="status" className="text-muted">Loading order…</p> : !order ? <div role="alert" className="rounded-xl border border-border bg-surface p-6"><h1 className="text-2xl font-semibold">Order unavailable</h1><p className="mt-2 text-muted">{error || 'Order not found.'}</p><Link to="/" className="mt-4 inline-flex min-h-11 items-center text-link underline">Continue shopping</Link></div>
        : <>
          <div className="mb-7 flex flex-wrap items-start justify-between gap-4 border-b border-border pb-5">
            <div><h1 className="text-2xl font-semibold">Order confirmed</h1>
              <p className="mt-2 text-sm text-muted">Order #{order.id} · {order.createdAt?.toDate?.().toLocaleString('en-PH') || 'Date pending'}</p></div>
            <span className="rounded-full border border-border bg-field px-3 py-1 text-xs font-medium">{order.status === 'placed' ? 'Placed' : order.status}</span>
          </div>
          <div className="grid min-w-0 gap-8 lg:grid-cols-[minmax(0,13fr)_minmax(18rem,7fr)]">
            <div className="min-w-0 space-y-6">
              <section className="rounded-xl border border-border bg-surface p-5 sm:p-6"><h2 className="text-xl font-semibold">Order details</h2>
                <ul className="mt-4 divide-y divide-border">{order.items?.map((item) => <li key={item.productId} className="flex min-w-0 items-center gap-4 py-4">
                  <ProductCover manga={item} className="w-12 shrink-0" />
                  <div className="min-w-0 flex-1"><p className="font-medium break-words">{item.title}</p><p className="text-sm text-muted">Vol. {item.volume} · Quantity {item.quantity} · {formatPrice(item.unitPrice)} each</p></div>
                  <span className="text-sm tabular-nums">{formatPrice(item.lineTotal)}</span>
                </li>)}</ul>
              </section>
              <section className="rounded-xl border border-border bg-surface p-5 sm:p-6"><h2 className="text-xl font-semibold">Shipping address</h2>
                <address className="mt-3 text-sm leading-relaxed text-muted not-italic">
                  {order.contact?.firstName} {order.contact?.lastName}<br />
                  {order.contact?.street}, {order.contact?.barangay}<br />
                  {order.contact?.city}, {order.contact?.province} {order.contact?.postalCode}<br />
                  {order.contact?.phone} · {order.contact?.email}
                </address>
              </section>
              <section className="rounded-xl border border-border bg-surface p-5 sm:p-6"><h2 className="text-xl font-semibold">Payment</h2>
                <p className="mt-3 text-sm text-muted">{order.paymentMethod === 'cod' ? 'Cash on Delivery' : order.paymentMethod} · {order.paymentStatus === 'unpaid' ? 'Payment due on delivery' : order.paymentStatus}</p>
              </section>
            </div>
            <OrderSummary subtotal={order.subtotal} shippingFee={order.shippingFee} total={order.total}>
              <Link to="/" className="motion-press mt-5 flex min-h-11 items-center justify-center rounded-md bg-action px-4 font-semibold hover:bg-action-hover">Continue shopping</Link>
            </OrderSummary>
          </div>
        </>}
    </main>
    <Footer />
  </div>
}
