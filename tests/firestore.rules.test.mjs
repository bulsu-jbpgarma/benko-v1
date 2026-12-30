import { after, before, beforeEach, test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { initializeTestEnvironment, assertFails, assertSucceeds } from '@firebase/rules-unit-testing'
import {
  collection, deleteDoc, doc, getDoc, getDocs, query, runTransaction, serverTimestamp,
  setDoc, updateDoc, where,
} from 'firebase/firestore'

let env
const product = (sku = 'BENKO-001') => ({
  title: 'Example volume', titleNormalized: 'example volume', author: 'Author',
  description: 'A book', genres: ['Fantasy'], volume: 1, edition: 'Paperback',
  sku, price: 59900, currency: 'PHP', stock: 5, imageUrl: '',
  mangaId: '', status: 'active', createdAt: serverTimestamp(),
  updatedAt: serverTimestamp(),
})

const adminDb = () => env.authenticatedContext('admin', { admin: true }).firestore()
const customerDb = () => env.authenticatedContext('customer').firestore()
const guestDb = () => env.unauthenticatedContext().firestore()

async function createProduct(db, id, sku = 'BENKO-001', overrides = {}) {
  const productRef = doc(db, 'products', id)
  const skuRef = doc(db, 'productSkus', sku)
  return runTransaction(db, async (tx) => {
    const reserved = await tx.get(skuRef)
    if (reserved.exists()) throw new Error('SKU already in use')
    tx.set(productRef, { ...product(sku), ...overrides })
    tx.set(skuRef, { productId: id })
  })
}

before(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-benko-rules',
    firestore: { rules: readFileSync(new URL('../firestore.rules', import.meta.url), 'utf8') },
  })
})
beforeEach(async () => env.clearFirestore())
after(async () => env?.cleanup())

test('active products are public, draft and archived products are admin-only', async () => {
  await createProduct(adminDb(), 'active')
  await createProduct(adminDb(), 'draft', 'BENKO-002', { status: 'draft' })
  await createProduct(adminDb(), 'archived', 'BENKO-003', { status: 'archived' })
  await createProduct(adminDb(), 'soldout', 'BENKO-004', { stock: 0 })

  assert.equal((await assertSucceeds(getDoc(doc(guestDb(), 'products', 'active')))).exists(), true)
  await assertFails(getDoc(doc(guestDb(), 'products', 'draft')))
  await assertFails(getDoc(doc(customerDb(), 'products', 'archived')))
  await assertFails(getDocs(collection(guestDb(), 'products')))
  const publicList = await assertSucceeds(getDocs(query(collection(guestDb(), 'products'), where('status', '==', 'active'))))
  assert.equal(publicList.size, 2) // Availability does not determine publication.
  assert.equal((await assertSucceeds(getDocs(collection(adminDb(), 'products')))).size, 4)
})

test('customers cannot write products or mint their own admin claim', async () => {
  await assertFails(createProduct(customerDb(), 'unauthorized'))
  await assertFails(setDoc(doc(customerDb(), 'productSkus', 'BENKO-002'), { productId: 'unauthorized' }))
  await assertFails(setDoc(doc(customerDb(), 'profiles', 'customer'), {
    displayName: 'Customer', role: 'admin', createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
  }))
  await assertSucceeds(setDoc(doc(customerDb(), 'profiles', 'customer'), {
    displayName: 'Customer', createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
  }))
  await assertFails(updateDoc(doc(customerDb(), 'profiles', 'customer'), { role: 'admin', updatedAt: serverTimestamp() }))
  await assertFails(getDoc(doc(guestDb(), 'profiles', 'customer')))
})

test('admin creation requires an atomic SKU reservation and validates fields', async () => {
  await assertFails(setDoc(doc(adminDb(), 'products', 'unreserved'), product()))
  await assertFails(setDoc(doc(adminDb(), 'productSkus', 'BENKO-999'), { productId: 'missing' }))
  await assertSucceeds(createProduct(adminDb(), 'valid'))
  await assert.rejects(createProduct(adminDb(), 'duplicate'))
  assert.equal((await getDoc(doc(adminDb(), 'productSkus', 'BENKO-001'))).data().productId, 'valid')
  for (const [id, sku, override] of [
    ['negative', 'BENKO-002', { price: -1 }],
    ['fraction', 'BENKO-003', { price: 1.5 }],
    ['stock', 'BENKO-004', { stock: -1 }],
    ['status', 'BENKO-005', { status: 'published' }],
    ['currency', 'BENKO-006', { currency: 'USD' }],
  ]) {
    await assertFails(createProduct(adminDb(), id, sku, override))
  }
})

test('simultaneous administrators cannot claim the same SKU twice', async () => {
  const results = await Promise.allSettled([
    createProduct(adminDb(), 'first', 'BENKO-011'),
    createProduct(adminDb(), 'second', 'BENKO-011'),
  ])
  assert.equal(results.filter(({ status }) => status === 'fulfilled').length, 1)
  assert.equal(results.filter(({ status }) => status === 'rejected').length, 1)
  const reservation = await getDoc(doc(adminDb(), 'productSkus', 'BENKO-011'))
  assert.ok(['first', 'second'].includes(reservation.data().productId))
})

test('only admins can edit; SKU, timestamps and hard deletion remain protected', async () => {
  await createProduct(adminDb(), 'original')
  await assertFails(updateDoc(doc(customerDb(), 'products', 'original'), { stock: 0, updatedAt: serverTimestamp() }))
  await assertSucceeds(updateDoc(doc(adminDb(), 'products', 'original'), { status: 'archived', updatedAt: serverTimestamp() }))
  await assertFails(updateDoc(doc(adminDb(), 'products', 'original'), { sku: 'BENKO-009', updatedAt: serverTimestamp() }))
  await assertFails(updateDoc(doc(adminDb(), 'products', 'original'), { stock: -1, updatedAt: serverTimestamp() }))
  await assertFails(updateDoc(doc(adminDb(), 'products', 'original'), { createdAt: serverTimestamp(), updatedAt: serverTimestamp() }))
  await assertFails(setDoc(doc(adminDb(), 'productSkus', 'BENKO-001'), { productId: 'other' }))
  await assertFails(deleteDoc(doc(adminDb(), 'products', 'original')))
})
