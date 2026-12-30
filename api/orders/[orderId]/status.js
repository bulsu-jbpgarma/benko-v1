import { getAuth } from 'firebase-admin/auth'
import { FieldValue, getFirestore } from 'firebase-admin/firestore'
import { initializeOrderBackend } from '../index.js'
import { orderTransition, validOrderStatus } from '../statusTransitions.js'
import { readLimitedJson } from '../orderValidation.js'

export const config = { runtime: 'nodejs' }

export async function POST(request) {
  if (!initializeOrderBackend()) return Response.json({ error: 'Order backend is not configured.' }, { status: 503 })
  const token = request.headers.get('authorization')?.match(/^Bearer (.+)$/)?.[1]
  const identity = token ? await getAuth().verifyIdToken(token, true).catch(() => null) : null
  if (identity?.admin !== true) return Response.json({ error: 'Admin access required.' }, { status: 403 })
  const orderId = new URL(request.url).pathname.match(/^\/api\/orders\/([0-9a-f]{32})\/status$/)?.[1]
  if (Number(request.headers.get('content-length')) > 1024) return Response.json({ error: 'Request is too large.' }, { status: 413 })
  let body
  try { body = await readLimitedJson(request, 1024) }
  catch (error) { return Response.json({ error: error instanceof RangeError ? 'Request is too large.' : 'Invalid request.' }, { status: error instanceof RangeError ? 413 : 400 }) }
  if (!orderId || !validOrderStatus(body?.status)) {
    return Response.json({ error: 'Invalid order or status.' }, { status: 400 })
  }
  const db = getFirestore()
  const ref = db.collection('orders').doc(orderId)
  try {
    await db.runTransaction(async (transaction) => {
      const snapshot = await transaction.get(ref)
      if (!snapshot.exists) throw new Error('Order not found.')
      const order = snapshot.data()
      const transition = orderTransition(order.status, body.status)
      if (transition === 'unchanged') return
      if (transition !== 'allowed') throw new Error('Invalid status transition.')
      if (body.status === 'cancelled') {
        const products = order.items.map((item) => db.collection('products').doc(item.productId))
        const snapshots = await transaction.getAll(...products)
        for (let index = 0; index < products.length; index += 1) {
          if (!snapshots[index].exists) throw new Error('Product is missing; cancellation needs manual review.')
          transaction.update(products[index], {
            stock: FieldValue.increment(order.items[index].quantity), updatedAt: FieldValue.serverTimestamp(),
          })
        }
      }
      transaction.update(ref, {
        status: body.status, updatedAt: FieldValue.serverTimestamp(),
        ...(body.status === 'cancelled' ? { cancelledAt: FieldValue.serverTimestamp() } : {}),
      })
    })
    return Response.json({ status: body.status })
  } catch (error) {
    if (['Order not found.', 'Invalid status transition.', 'Product is missing; cancellation needs manual review.'].includes(error.message)) {
      return Response.json({ error: error.message }, { status: 409 })
    }
    console.error('Order transition failed', error)
    return Response.json({ error: 'Could not update the order.' }, { status: 500 })
  }
}
