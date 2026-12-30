import { Helmet } from 'react-helmet'
import { Link, useNavigate } from 'react-router'
import { useAuth } from '../../auth/context/useAuth.js'
import CheckoutProgress from '../components/CheckoutProgress.jsx'
import CartItem from '../components/CartItem.jsx'
import OrderSummary from '../components/OrderSummary.jsx'
import StoreHeader from '../../manga/components/StoreHeader.jsx'
import Footer from '../../manga/components/Footer.jsx'

export default function CartPage() {
  const navigate = useNavigate()
  const { user, loading, cartEntries, cartResolving, itemCount, changeQuantity } = useAuth()
  const subtotal = cartEntries.reduce((sum, { product, quantity }) => sum + (product?.price ?? 0) * quantity, 0)
  const available = !loading && !cartResolving && cartEntries.length > 0 && cartEntries.every(({ product, quantity }) =>
    product && product.status === 'active' && quantity > 0 && quantity <= product.stock)
  return <div className="flex min-h-svh flex-col">
    <Helmet><title>Shopping Cart | Benko</title></Helmet>
    <StoreHeader manga={[]} itemCount={itemCount} onOpenCart={() => navigate('/cart')} onOpenSearch={() => navigate('/', { state: { openSearch: true } })} />
    <main id="main-content" className="store-container flex-1 py-8 sm:py-12">
      <CheckoutProgress current="Cart" />
      <div className="mb-7 flex flex-wrap items-center justify-between gap-3"><h1 className="text-2xl font-semibold">Shopping Cart</h1><Link to="/" className="text-sm text-link underline underline-offset-4">Continue shopping</Link></div>
      <div className="grid min-w-0 gap-8 lg:grid-cols-[minmax(0,13fr)_minmax(18rem,7fr)]">
        <section aria-label="Cart items" className="min-w-0">
          {(loading || cartResolving) && <p role="status" className="mb-4 text-sm text-muted">Checking your cart…</p>}
          {cartEntries.length ? <ul className="divide-y divide-border border-y border-border">{cartEntries.map((entry) =>
            <CartItem key={entry.id} entry={entry} onQuantityChange={changeQuantity} />)}</ul>
            : !loading && <div className="rounded-xl border border-border bg-surface p-8"><p className="text-muted">Your cart is empty.</p><Link to="/" className="mt-4 inline-flex min-h-11 items-center text-link underline">Browse manga</Link></div>}
        </section>
        <OrderSummary subtotal={subtotal} shippingFee={null} total={null}>
          <p className="mt-4 text-sm text-muted">Shipping is confirmed at checkout. No discounts are currently configured.</p>
          <Link to={user ? '/checkout' : '/sign-in'} state={user ? undefined : { from: '/checkout' }}
            aria-disabled={!available} onClick={(event) => { if (!available) event.preventDefault() }}
            className={`motion-press mt-5 flex min-h-11 items-center justify-center rounded-md bg-action px-4 font-semibold hover:bg-action-hover ${!available ? 'cursor-not-allowed opacity-50' : ''}`}>
            {user ? 'Proceed to Checkout' : 'Sign in to checkout'}
          </Link>
          {!available && cartEntries.length > 0 && !cartResolving && <p role="alert" className="mt-3 text-sm text-link">Remove unavailable items or adjust quantities before checkout.</p>}
        </OrderSummary>
      </div>
    </main>
    <Footer />
  </div>
}
