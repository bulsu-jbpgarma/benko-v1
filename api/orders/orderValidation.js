export async function readLimitedJson(request, maxBytes) {
  const reader = request.body?.getReader()
  if (!reader) throw new SyntaxError('Missing request body')
  const chunks = []
  let size = 0
  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    size += value.byteLength
    if (size > maxBytes) {
      await reader.cancel()
      throw new RangeError('Request is too large')
    }
    chunks.push(Buffer.from(value))
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8'))
}

export function validateContact(input) {
  const values = {}
  const lengths = { email: 254, phone: 20, firstName: 80, lastName: 80, province: 100, city: 100, barangay: 100, street: 240, postalCode: 10 }
  for (const [field, max] of Object.entries(lengths)) {
    const value = input?.[field]
    if (typeof value !== 'string' || !value.trim() || value.trim().length > max) return null
    values[field] = value.trim()
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)
    || !/^\+?[\d\s()-]{7,20}$/.test(values.phone)
    || !/^\d{4}$/.test(values.postalCode)) return null
  return values
}

export function orderLine(product, quantity, quotedPrice) {
  if (!Number.isSafeInteger(quantity) || quantity < 1 || quantity > 100
    || !product || product.status !== 'active' || !Number.isSafeInteger(product.stock) || product.stock < quantity
    || !Number.isSafeInteger(product.price) || product.price < 0 || product.currency !== 'PHP') {
    throw new Error('A product is unavailable or has insufficient stock. Review your cart.')
  }
  if (product.price !== quotedPrice) throw new Error('A product price changed. Refresh your cart before placing the order.')
  const lineTotal = product.price * quantity
  if (!Number.isSafeInteger(lineTotal)) throw new Error('Order total is invalid.')
  return lineTotal
}
