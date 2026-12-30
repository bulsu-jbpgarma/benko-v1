import { useEffect, useRef, useState } from 'react'
import { Helmet } from 'react-helmet'
import { Link, useNavigate } from 'react-router'
import { toast } from 'sonner'
import { useAuth } from '../../auth/context/useAuth.js'
import CheckoutProgress from '../../cart/components/CheckoutProgress.jsx'
import OrderSummary from '../../cart/components/OrderSummary.jsx'
import ProductCover from '../../manga/components/ProductCover.jsx'
import StoreHeader from '../../manga/components/StoreHeader.jsx'
import Footer from '../../manga/components/Footer.jsx'
import formatPrice from '../../manga/formatPrice.js'
import { loadAddresses, loadProfile, saveAddress, setDefaultAddress } from '../../auth/services/accountService.js'
import { getCheckoutConfig, placeOrder } from '../services/orderService.js'
import { Alert } from '../../../components/ui/Alert.jsx'

const fields = [
  ['email', 'Email address', 'email', 'email', 254], ['phone', 'Phone number', 'tel', 'tel', 20],
  ['firstName', 'First name', 'text', 'given-name', 80], ['lastName', 'Last name', 'text', 'family-name', 80],
  ['province', 'Province', 'text', 'address-level1', 100], ['city', 'City or municipality', 'text', 'address-level2', 100],
  ['barangay', 'Barangay', 'text', 'address-level3', 100], ['street', 'Street address', 'text', 'street-address', 240],
  ['postalCode', 'Postal code', 'text', 'postal-code', 10],
]

function validate(values) {
  const errors = {}
  for (const [key, label] of fields) {
    if (!values[key]?.trim()) errors[key] = `${label} is required.`
  }
  if (values.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) errors.email = 'Enter a valid email address.'
  if (values.phone && !/^\+?[\d\s()-]{7,20}$/.test(values.phone)) errors.phone = 'Enter a valid phone number.'
  if (values.postalCode && !/^\d{4}$/.test(values.postalCode)) errors.postalCode = 'Enter a four-digit postal code.'
  return errors
}

export default function CheckoutPage() {
  const { user, cartEntries, cartResolving, itemCount, clearCart } = useAuth()
  const navigate = useNavigate()
  const [values, setValues] = useState(() => {
    const name = (user?.displayName || '').trim().split(/\s+/)
    return Object.fromEntries(fields.map(([key]) => [key,
      key === 'email' ? user?.email || '' : key === 'firstName' ? name[0] || ''
        : key === 'lastName' ? name.length > 1 ? name.slice(1).join(' ') : '' : '']))
  })
  const [errors, setErrors] = useState({})
  const [config, setConfig] = useState(null)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [addresses, setAddresses] = useState([])
  const [selectedAddress, setSelectedAddress] = useState('new')
  const [saveNewAddress, setSaveNewAddress] = useState(false)
  const [addressLabel, setAddressLabel] = useState('Home')
  const submittingRef = useRef(false)
  const subtotal = cartEntries.reduce((sum, { product, quantity }) => sum + (product?.price ?? 0) * quantity, 0)
  const validCart = !cartResolving && cartEntries.length > 0 && cartEntries.every(({ product, quantity }) =>
    product && product.status === 'active' && quantity > 0 && quantity <= product.stock)

  useEffect(() => {
    let active = true
    getCheckoutConfig().then((value) => { if (active) setConfig(value) }, () => { if (active) setConfig({ available: false }) })
    return () => { active = false }
  }, [])
  useEffect(() => {
    let active = true
    Promise.all([loadProfile(user.uid), loadAddresses(user.uid)]).then(([profile, list]) => {
      if (!active) return
      setAddresses(list)
      setValues((current) => ({
        ...current,
        email: current.email || user.email || '',
        phone: current.phone || profile?.phone || '',
        firstName: profile?.firstName || current.firstName || '',
        lastName: profile?.lastName || current.lastName || '',
      }))
      if (list.length) setSelectedAddress(list.some((item) => item.id === profile?.defaultAddressId) ? profile.defaultAddressId : list[0].id)
    }, () => { if (active) setError('Could not load saved addresses. You can still enter a new address.') })
    return () => { active = false }
  }, [user.uid, user.email])

  const activeAddress = addresses.find((item) => item.id === selectedAddress)
  const contact = activeAddress ? { ...values, ...Object.fromEntries(
    ['firstName', 'lastName', 'phone', 'province', 'city', 'barangay', 'street', 'postalCode']
      .map((key) => [key, activeAddress[key]])) } : values

  async function submit(event) {
    event.preventDefault()
    if (submittingRef.current || !validCart || !config?.available) return
    const nextErrors = validate(contact)
    if (!activeAddress && saveNewAddress && !addressLabel.trim()) nextErrors['address-label'] = 'Enter an address label.'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) {
      document.getElementById(Object.keys(nextErrors)[0])?.focus()
      return
    }
    submittingRef.current = true
    setSubmitting(true)
    setError('')
    let requestId
    try {
      const orderInput = { items: cartEntries.map(({ id, quantity, product }) => ({ id, quantity, unitPrice: product.price })),
        contact, shippingLabel: activeAddress?.label || addressLabel, paymentMethod: 'cod' }
      const fingerprint = JSON.stringify(orderInput)
      const stored = sessionStorage.getItem('benko-order-request')
      const previous = stored?.startsWith('{') ? JSON.parse(stored) : null
      requestId = previous?.fingerprint === fingerprint ? previous.id : crypto.randomUUID()
      sessionStorage.setItem('benko-order-request', JSON.stringify({ id: requestId, fingerprint }))
      const orderId = await placeOrder({ requestId, ...orderInput })
      clearCart()
      sessionStorage.removeItem('benko-order-request')
      if (!activeAddress && saveNewAddress) {
        try {
          const id = await saveAddress(user.uid, { ...values, label: addressLabel })
          if (!addresses.length) await setDefaultAddress(user.uid, id)
        } catch { toast.error('Order placed, but the address could not be saved.', { toasterId: 'storefront' }) }
      }
      navigate(`/orders/${orderId}/confirmation`, { replace: true })
    } catch (cause) {
      setError(cause.message || 'Could not place your order. Your cart was kept.')
      setSubmitting(false)
      submittingRef.current = false
    }
  }

  return <div className="flex min-h-svh flex-col">
    <Helmet><title>Checkout | Benko</title></Helmet>
    <StoreHeader manga={[]} itemCount={itemCount} onOpenCart={() => navigate('/cart')} onOpenSearch={() => navigate('/', { state: { openSearch: true } })} />
    <main id="main-content" className="store-container flex-1 py-8 sm:py-12">
      <CheckoutProgress current="Checkout" />
      <div className="mb-7 flex flex-wrap items-center justify-between gap-3"><h1 className="text-2xl font-semibold">Checkout</h1><Link to="/cart" className="text-sm text-link underline underline-offset-4">Return to cart</Link></div>
      <Alert className="mb-6">This is a simulated checkout. No actual payment will be collected, and no physical products will be shipped. Please use fictional contact and shipping information.</Alert>
      <form id="checkout-form" onSubmit={submit} noValidate className="grid min-w-0 gap-8 lg:grid-cols-[minmax(0,13fr)_minmax(18rem,7fr)]">
        <div className="min-w-0 space-y-6">
          {addresses.length > 0 && <section className="rounded-xl border border-border bg-surface p-5 sm:p-6">
            <h2 className="mb-4 text-xl font-semibold">Shipping address</h2>
            <div role="radiogroup" aria-label="Saved shipping addresses" className="space-y-2">
              {addresses.map((address) => <label key={address.id} className="flex cursor-pointer gap-3 rounded-md border border-border bg-field p-3 text-sm">
                <input type="radio" name="selectedAddress" checked={selectedAddress === address.id} onChange={() => setSelectedAddress(address.id)} className="accent-action" />
                <span><strong>{address.label}</strong> · {address.firstName} {address.lastName}<br /><span className="text-muted">{address.street}, {address.barangay}, {address.city}, {address.province} {address.postalCode}</span></span>
              </label>)}
              <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-md border border-border bg-field px-3 text-sm"><input type="radio" name="selectedAddress" checked={selectedAddress === 'new'} onChange={() => setSelectedAddress('new')} className="accent-action" />Use a new shipping address</label>
            </div>
          </section>}
          {[['Contact information', fields.slice(0, 2)], ...(selectedAddress === 'new' ? [['Shipping information', fields.slice(2)]] : [])].map(([heading, sectionFields]) =>
            <section key={heading} className="rounded-xl border border-border bg-surface p-5 sm:p-6">
              <h2 className="mb-5 text-xl font-semibold">{heading}</h2>
              <div className="grid gap-4 sm:grid-cols-2">{sectionFields.map(([key, label, type, autoComplete, maxLength]) =>
                <div key={key} className={key === 'street' ? 'sm:col-span-2' : ''}>
                  <label htmlFor={key} className="mb-1.5 block text-sm font-medium">{label} <span aria-hidden="true" className="text-accent">*</span></label>
                  <input id={key} name={key} type={type} autoComplete={autoComplete} maxLength={maxLength} required
                    value={activeAddress && key === 'phone' ? activeAddress.phone : values[key]} disabled={Boolean(activeAddress && key === 'phone')}
                    onChange={(event) => setValues((current) => ({ ...current, [key]: event.target.value }))}
                    aria-invalid={Boolean(errors[key])} aria-describedby={errors[key] ? `${key}-error` : undefined}
                    className="min-h-11 w-full rounded-md border border-border bg-field px-3 text-foreground outline-none focus-visible:border-link aria-[invalid=true]:border-accent" />
                  {errors[key] && <p id={`${key}-error`} role="alert" className="mt-1 text-sm text-link">{errors[key]}</p>}
                </div>)}</div>
            </section>)}
          {selectedAddress === 'new' && <label className="flex min-h-11 items-center gap-3 text-sm text-muted">
            <input type="checkbox" checked={saveNewAddress} onChange={(event) => setSaveNewAddress(event.target.checked)} className="accent-action" />Save this address to my account
          </label>}
          {selectedAddress === 'new' && saveNewAddress && <div><label htmlFor="address-label" className="mb-1 block text-sm font-medium">Address label</label>
            <input id="address-label" value={addressLabel} maxLength={40} onChange={(event) => setAddressLabel(event.target.value)}
              aria-invalid={Boolean(errors['address-label'])} aria-describedby={errors['address-label'] ? 'address-label-error' : undefined}
              className="min-h-11 w-full rounded-md border border-border bg-field px-3 aria-[invalid=true]:border-accent" />
            {errors['address-label'] && <p role="alert" id="address-label-error" className="mt-1 text-sm text-link">{errors['address-label']}</p>}</div>}
          <section className="rounded-xl border border-border bg-surface p-5 sm:p-6">
            <h2 className="mb-4 text-xl font-semibold">Payment method</h2>
            <label className="flex items-start gap-3 rounded-md border border-border bg-field p-4"><input type="radio" name="paymentMethod" value="cod" defaultChecked className="mt-1 accent-action" /><span><strong className="block font-medium">Cash on Delivery (simulated)</strong><span className="text-sm text-muted">No payment or delivery takes place.</span></span></label>
            <p className="mt-3 text-sm text-muted">Demo checkout: no electronic payment is processed.</p>
          </section>
        </div>
        <OrderSummary subtotal={subtotal} shippingFee={config?.available ? config.shippingFee : null}
          total={config?.available ? subtotal + config.shippingFee : null}>
          <ul className="mt-5 divide-y divide-border border-t border-border">{cartEntries.map(({ id, product, quantity, title }) =>
            <li key={id} className="flex items-center gap-3 py-3">
              {product && <ProductCover manga={product} className="w-10 shrink-0" />}
              <span className="min-w-0 flex-1 text-sm break-words">{product?.title || title || 'Unavailable product'} <span className="text-muted">× {quantity}</span></span>
              {product && <span className="text-sm tabular-nums">{formatPrice(product.price * quantity)}</span>}
            </li>)}</ul>
          {!config && <p role="status" className="mt-4 text-sm text-muted">Checking checkout availability…</p>}
          {config && !config.available && <p role="alert" className="mt-4 text-sm text-link">Orders are paused until the store configures its secure checkout and shipping fee. Your cart is safe.</p>}
          {!validCart && !cartResolving && <p role="alert" className="mt-4 text-sm text-link">Your cart is empty or contains unavailable items. <Link to="/cart" className="underline">Review cart</Link>.</p>}
          {error && <p role="alert" className="mt-4 text-sm text-link">{error}</p>}
          <button type="submit" disabled={submitting || !validCart || !config?.available}
            className="motion-press mt-5 min-h-11 w-full rounded-md bg-action px-4 font-semibold hover:bg-action-hover disabled:cursor-not-allowed disabled:opacity-50">{submitting ? 'Placing order…' : 'Place Order'}</button>
        </OrderSummary>
      </form>
    </main>
    <Footer />
  </div>
}
