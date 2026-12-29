import { Helmet } from 'react-helmet'
import { Link } from 'react-router'
import AuthLayout from '../../../layouts/AuthLayout.jsx'

export default function CheckoutPage() {
  return (
    <AuthLayout>
      <Helmet><title>Checkout preview | Benko</title></Helmet>
      <section className="self-center rounded-lg border border-border bg-surface p-6" aria-labelledby="checkout-title">
        <h2 id="checkout-title" className="font-display text-4xl font-bold uppercase">Checkout preview</h2>
        <p className="mt-2 text-muted">Benko is a demo storefront. Payments and order placement aren’t available.</p>
        <Link to="/cart" className="mt-4 inline-flex min-h-11 items-center rounded-sm bg-action px-4 font-bold hover:bg-action-hover">
          Back to cart
        </Link>
      </section>
    </AuthLayout>
  )
}
