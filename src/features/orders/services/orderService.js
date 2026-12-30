import { collection, doc, getCountFromServer, getDoc, getDocs, limit, orderBy, query, startAfter, where } from 'firebase/firestore'
import { auth } from '../../auth/firebase.js'
import { db } from '../../products/services/firestore.js'

export async function getCheckoutConfig() {
  const response = await fetch('/api/orders', { cache: 'no-store' })
  if (!response.ok) throw new Error('Checkout configuration is unavailable.')
  return response.json()
}

export async function placeOrder(payload) {
  const token = await auth.currentUser?.getIdToken()
  if (!token) throw new Error('Sign in again to place your order.')
  const response = await fetch('/api/orders', {
    method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(payload),
  })
  const result = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(result.error || 'Could not place your order. Your cart was kept.')
  return result.orderId
}

export async function getOrder(orderId) {
  if (!/^[0-9a-f]{32}$/.test(orderId)) return null
  const snapshot = await getDoc(doc(db, 'orders', orderId))
  return snapshot.exists() ? { id: snapshot.id, ...snapshot.data() } : null
}

export async function getCustomerOrders(uid, cursor = null) {
  const base = query(collection(db, 'orders'), where('customerId', '==', uid), orderBy('createdAt', 'desc'))
  const snapshot = await getDocs(query(base, ...(cursor ? [startAfter(cursor)] : []), limit(10)))
  return { items: snapshot.docs.map((item) => ({ id: item.id, ...item.data() })), cursor: snapshot.docs.at(-1) ?? null }
}

export async function getAdminOrderCounts() {
  const orders = collection(db, 'orders')
  const statuses = ['pending', 'processing', 'completed']
  const [total, ...counts] = await Promise.all([
    getCountFromServer(query(orders)),
    ...statuses.map((status) => getCountFromServer(query(orders, status === 'pending'
      ? where('status', 'in', ['pending', 'placed']) : where('status', '==', status)))),
  ])
  return Object.fromEntries([['total', total.data().count], ...statuses.map((status, index) => [status, counts[index].data().count])])
}

export async function getAdminOrders({ status = '', search = '', direction = 'desc', cursor = null } = {}) {
  const orders = collection(db, 'orders')
  const text = search.trim().toLowerCase()
  if (text && /^[0-9a-f]{32}$/.test(text)) {
    const item = await getOrder(text)
    return { items: item && (!status || item.status === status) ? [item] : [], cursor: null }
  }
  const filters = []
  if (status) filters.push(where('status', '==', status))
  if (text) {
    filters.push(where('customerNameNormalized', '>=', text), where('customerNameNormalized', '<=', `${text}\uf8ff`),
      orderBy('customerNameNormalized'))
  }
  filters.push(orderBy('createdAt', direction))
  const snapshot = await getDocs(query(orders, ...filters, ...(cursor ? [startAfter(cursor)] : []), limit(10)))
  return { items: snapshot.docs.map((item) => ({ id: item.id, ...item.data() })), cursor: snapshot.docs.at(-1) ?? null }
}

export async function updateOrderStatus(orderId, status) {
  const token = await auth.currentUser?.getIdToken()
  if (!token) throw new Error('Sign in as an admin.')
  const response = await fetch(`/api/orders/${orderId}/status`, { method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ status }) })
  const result = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(result.error || 'Could not update order.')
  return result
}
