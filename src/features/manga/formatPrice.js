const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })

export default function formatPrice(cents) {
  return currency.format(cents / 100)
}
