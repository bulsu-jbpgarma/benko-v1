import { createHash } from 'node:crypto'
import { cert, getApps, initializeApp } from 'firebase-admin/app'
import { getAuth } from 'firebase-admin/auth'
import { FieldValue, getFirestore } from 'firebase-admin/firestore'
import { orderLine, readLimitedJson, validateContact } from './orderValidation.js'

export const config = { runtime: 'nodejs' }

export function initializeOrderBackend() {
  if (!process.env.FIREBASE_PROJECT_ID || !process.env.FIREBASE_CLIENT_EMAIL || !process.env.FIREBASE_PRIVATE_KEY) return null
  if (!getApps().length) initializeApp({
    credential: cert({
      projectId: process.env.FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
    }),
  })
  return true
}

function configuration() {
  const fee = process.env.ORDER_SHIPPING_FEE_CENTAVOS
  if (!/^(0|[1-9]\d*)$/.test(fee ?? '') || !Number.isSafeInteger(Number(fee))) return null
  return initializeOrderBackend() ? Number(fee) : null
}

function json(body, status = 200) {
  return Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } })
}

async function customer(request) {
  const token = request.headers.get('authorization')?.match(/^Bearer (.+)$/)?.[1]
  return token ? getAuth().verifyIdToken(token, true).catch(() => null) : null
}

export async function GET() {
  const shippingFee = configuration()
  return json({ available: shippingFee !== null, shippingFee })
}

export async function POST(request) {
  const shippingFee = configuration()
  if (shippingFee === null) return json({ error: 'Checkout is not configured.' }, 503)
  const identity = await customer(request)
  if (!identity) return json({ error: 'Sign in again to place your order.' }, 401)
  if (Number(request.headers.get('content-length')) > 16384) return json({ error: 'Order request is too large.' }, 413)
  let input
  try { input = await readLimitedJson(request, 16384) }
  catch (error) { return json({ error: error instanceof RangeError ? 'Order request is too large.' : 'Invalid order request.' }, error instanceof RangeError ? 413 : 400) }
  const contact = validateContact(input?.contact)
  const entries = input?.items
  if (!contact || !Array.isArray(entries) || entries.length < 1 || entries.length > 30
    || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(input?.requestId ?? '')
    || input.paymentMethod !== 'cod'
    || entries.some((entry) => !entry || typeof entry.id !== 'string' || !/^[\w-]{1,120}$/.test(entry.id)
      || !Number.isSafeInteger(entry.quantity) || entry.quantity < 1 || entry.quantity > 100
      || !Number.isSafeInteger(entry.unitPrice) || entry.unitPrice < 0)
    || new Set(entries.map(({ id }) => id)).size !== entries.length) return json({ error: 'Check your order details.' }, 400)

  const db = getFirestore()
  const orderId = createHash('sha256').update(`${identity.uid}:${input.requestId}`).digest('hex').slice(0, 32)
  const requestFingerprint = createHash('sha256').update(JSON.stringify({
    contact, items: entries, shippingLabel: typeof input.shippingLabel === 'string' ? input.shippingLabel.trim().slice(0, 40) : '',
  })).digest('hex')
  const orderRef = db.collection('orders').doc(orderId)
  const productRefs = entries.map(({ id }) => db.collection('products').doc(id))
  try {
    await db.runTransaction(async (transaction) => {
      const existing = await transaction.get(orderRef)
      if (existing.exists) {
        if (existing.data().requestFingerprint !== requestFingerprint) throw new Error('This submission key belongs to a different order. Please retry checkout.')
        return
      }
      const products = await transaction.getAll(...productRefs)
      let subtotal = 0
      const lines = products.map((snapshot, index) => {
        const product = snapshot.data()
        const quantity = entries[index].quantity
        const lineTotal = orderLine(product, quantity, entries[index].unitPrice)
        subtotal += lineTotal
        if (!Number.isSafeInteger(subtotal)) throw new Error('Order total is invalid.')
        return { productId: snapshot.id, sku: product.sku, title: product.title, author: product.author,
          volume: product.volume, edition: product.edition, imageUrl: product.imageUrl,
          quantity, unitPrice: product.price, lineTotal }
      })
      const total = subtotal + shippingFee
      if (!Number.isSafeInteger(total)) throw new Error('Order total is invalid.')
      for (let index = 0; index < products.length; index += 1) {
        transaction.update(productRefs[index], { stock: products[index].data().stock - entries[index].quantity,
          updatedAt: FieldValue.serverTimestamp() })
      }
      transaction.create(orderRef, {
        customerId: identity.uid, contact, items: lines, subtotal, shippingFee, discount: 0, total, requestFingerprint,
        shippingAddress: { label: typeof input.shippingLabel === 'string' ? input.shippingLabel.trim().slice(0, 40) : '',
          firstName: contact.firstName, lastName: contact.lastName, phone: contact.phone,
          province: contact.province, city: contact.city, barangay: contact.barangay,
          street: contact.street, postalCode: contact.postalCode },
        customerNameNormalized: `${contact.firstName} ${contact.lastName}`.toLowerCase(),
        currency: 'PHP', paymentMethod: 'cod', paymentStatus: 'unpaid', simulated: true, status: 'pending',
        createdAt: FieldValue.serverTimestamp(), updatedAt: FieldValue.serverTimestamp(),
      })
    })
    return json({ orderId })
  } catch (error) {
    if (error.message.startsWith('A product') || error.message === 'Order total is invalid.') return json({ error: error.message }, 409)
    if (error.message === 'A product price changed. Refresh your cart before placing the order.') return json({ error: error.message }, 409)
    if (error.message === 'This submission key belongs to a different order. Please retry checkout.') return json({ error: error.message }, 409)
    console.error('Order creation failed', error)
    return json({ error: 'Could not place your order. Your cart was kept; please try again.' }, 500)
  }
}
