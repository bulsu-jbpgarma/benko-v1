import { doc, getDoc } from 'firebase/firestore'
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
