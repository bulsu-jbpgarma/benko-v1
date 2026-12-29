const currency = new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' })

export default function formatPrice(cents) {
  return currency.format(cents / 100)
}
