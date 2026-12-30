import formatPrice from '../../manga/formatPrice.js'

export default function OrderSummary({ subtotal, shippingFee, total, children }) {
  return <aside className="min-w-0 lg:sticky lg:top-24 lg:self-start">
    <div className="rounded-xl border border-border bg-surface p-5 sm:p-6">
      <h2 className="text-xl font-semibold">Order summary</h2>
      <dl className="mt-5 space-y-3 text-sm">
        <div className="flex justify-between gap-4"><dt className="text-muted">Subtotal</dt><dd>{formatPrice(subtotal)}</dd></div>
        <div className="flex justify-between gap-4"><dt className="text-muted">Shipping</dt><dd>{shippingFee === null ? 'Calculated at checkout' : formatPrice(shippingFee)}</dd></div>
        {total !== null && <div className="flex justify-between gap-4 border-t border-border pt-4 text-base font-semibold"><dt>Total</dt><dd>{formatPrice(total)}</dd></div>}
      </dl>
      {children}
    </div>
  </aside>
}
