import { after, before, beforeEach, test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { initializeTestEnvironment, assertFails, assertSucceeds } from '@firebase/rules-unit-testing'
import {
  collection, deleteDoc, doc, endAt, getCountFromServer, getDoc, getDocs, limit,
  orderBy, query, runTransaction, serverTimestamp, setDoc, startAfter, startAt,
  updateDoc, where,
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
  await assertFails(createProduct(guestDb(), 'guest-product', 'BENKO-GUEST'))
  await assertFails(setDoc(doc(customerDb(), 'productSkus', 'BENKO-002'), { productId: 'unauthorized' }))
  await assertFails(setDoc(doc(guestDb(), 'productSkus', 'BENKO-GUEST'), { productId: 'guest-product' }))
  await assertFails(setDoc(doc(customerDb(), 'profiles', 'customer'), {
    displayName: 'Customer', role: 'admin', createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
  }))
  await assertSucceeds(setDoc(doc(customerDb(), 'profiles', 'customer'), {
    displayName: 'Customer', createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
  }))
  await assertFails(updateDoc(doc(customerDb(), 'profiles', 'customer'), { role: 'admin', updatedAt: serverTimestamp() }))
  await assertFails(getDoc(doc(guestDb(), 'profiles', 'customer')))
})

test('orders are readable only by their owner or admin, and browser writes are denied', async () => {
  await env.withSecurityRulesDisabled(async (context) => {
    await setDoc(doc(context.firestore(), 'orders', 'sample'), {
      customerId: 'customer', total: 59900, status: 'placed',
    })
  })
  assert.equal((await assertSucceeds(getDoc(doc(customerDb(), 'orders', 'sample')))).exists(), true)
  await assertSucceeds(getDoc(doc(adminDb(), 'orders', 'sample')))
  await assertFails(getDoc(doc(guestDb(), 'orders', 'sample')))
  await assertFails(getDoc(doc(env.authenticatedContext('other').firestore(), 'orders', 'sample')))
  await assertSucceeds(getDocs(query(collection(customerDb(), 'orders'), where('customerId', '==', 'customer'))))
  await assertFails(getDocs(collection(customerDb(), 'orders')))
  await assertFails(setDoc(doc(customerDb(), 'orders', 'new'), { customerId: 'customer' }))
  await assertFails(updateDoc(doc(customerDb(), 'orders', 'sample'), { total: 1 }))
  await assertFails(setDoc(doc(adminDb(), 'orders', 'admin-new'), { customerId: 'customer' }))
})

test('profiles and saved addresses are owner-only and cannot carry admin roles', async () => {
  const profile = doc(customerDb(), 'profiles', 'customer')
  await assertSucceeds(setDoc(profile, {
    displayName: 'Benko Reader', firstName: 'Benko', lastName: 'Reader', phone: '09171234567',
    defaultAddressId: '', createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
  }))
  await assertFails(updateDoc(profile, { role: 'admin', updatedAt: serverTimestamp() }))
  await assertFails(getDoc(doc(env.authenticatedContext('other').firestore(), 'profiles', 'customer')))
  const address = doc(customerDb(), 'profiles', 'customer', 'addresses', 'home')
  await assertSucceeds(setDoc(address, {
    label: 'Home', firstName: 'Benko', lastName: 'Reader', phone: '09171234567',
    province: 'Cebu', city: 'Cebu City', barangay: 'Lahug', street: 'Sample Street',
    postalCode: '6000', createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
  }))
  await assertFails(getDoc(doc(env.authenticatedContext('other').firestore(), 'profiles', 'customer', 'addresses', 'home')))
  await assertFails(setDoc(doc(env.authenticatedContext('other').firestore(), 'profiles', 'customer', 'addresses', 'work'), {
    label: 'Work', firstName: 'Other', lastName: 'User', phone: '09171234567',
    province: 'Cebu', city: 'Cebu City', barangay: 'Lahug', street: 'Sample Street',
    postalCode: '6000', createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
  }))
  await assertFails(updateDoc(address, { role: 'admin', updatedAt: serverTimestamp() }))
})

test('wishlist entries belong only to their owner and only active products can be saved', async () => {
  await createProduct(adminDb(), 'active')
  await createProduct(adminDb(), 'draft', 'BENKO-002', { status: 'draft' })
  const saved = doc(customerDb(), 'profiles', 'customer', 'wishlist', 'active')
  await assertSucceeds(setDoc(saved, { createdAt: serverTimestamp() }))
  await assertSucceeds(getDocs(collection(customerDb(), 'profiles', 'customer', 'wishlist')))
  const other = env.authenticatedContext('other').firestore()
  await assertFails(getDoc(doc(other, 'profiles', 'customer', 'wishlist', 'active')))
  await assertFails(getDocs(collection(other, 'profiles', 'customer', 'wishlist')))
  await assertFails(setDoc(doc(other, 'profiles', 'customer', 'wishlist', 'active'), { createdAt: serverTimestamp() }))
  await assertFails(deleteDoc(doc(other, 'profiles', 'customer', 'wishlist', 'active')))
  await assertFails(setDoc(doc(customerDb(), 'profiles', 'customer', 'wishlist', 'draft'), { createdAt: serverTimestamp() }))
  await assertFails(setDoc(doc(customerDb(), 'profiles', 'customer', 'wishlist', 'missing'), { createdAt: serverTimestamp() }))
  await assertFails(updateDoc(saved, { role: 'admin' }))
  await assertSucceeds(deleteDoc(saved))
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
  await assertFails(updateDoc(doc(guestDb(), 'products', 'original'), { stock: 0, updatedAt: serverTimestamp() }))
  await assertSucceeds(updateDoc(doc(adminDb(), 'products', 'original'), { stock: 7, price: 79900, updatedAt: serverTimestamp() }))
  assert.equal((await getDoc(doc(adminDb(), 'products', 'original'))).data().price, 79900)
  await assertSucceeds(updateDoc(doc(adminDb(), 'products', 'original'), { status: 'archived', updatedAt: serverTimestamp() }))
  await assertFails(updateDoc(doc(customerDb(), 'products', 'original'), { status: 'archived', updatedAt: serverTimestamp() }))
  await assertFails(updateDoc(doc(guestDb(), 'products', 'original'), { status: 'archived', updatedAt: serverTimestamp() }))
  assert.equal((await getDoc(doc(adminDb(), 'productSkus', 'BENKO-001'))).data().productId, 'original')
  await assert.rejects(createProduct(adminDb(), 'reuse-archived-sku'))
  await assertFails(updateDoc(doc(adminDb(), 'products', 'original'), { sku: 'BENKO-009', updatedAt: serverTimestamp() }))
  await assertFails(updateDoc(doc(adminDb(), 'products', 'original'), { stock: -1, updatedAt: serverTimestamp() }))
  await assertFails(updateDoc(doc(adminDb(), 'products', 'original'), { createdAt: serverTimestamp(), updatedAt: serverTimestamp() }))
  await assertFails(setDoc(doc(adminDb(), 'productSkus', 'BENKO-001'), { productId: 'other' }))
  await assertFails(deleteDoc(doc(adminDb(), 'products', 'original')))
})

test('admin title/SKU prefix search, exact genre/status filtering, count and 10-item cursor pages', async () => {
  for (let index = 0; index < 12; index += 1) {
    const number = String(index).padStart(2, '0')
    await createProduct(adminDb(), `volume-${number}`, `BK-${number}`, {
      title: `Volume ${number}`, titleNormalized: `volume ${number}`,
      genres: [index % 2 ? 'fantasy' : 'adventure'],
      status: index < 10 ? 'active' : 'draft',
    })
  }
  const col = collection(adminDb(), 'products')
  const all = query(col, orderBy('titleNormalized'))
  const first = await getDocs(query(all, limit(10)))
  const second = await getDocs(query(all, startAfter(first.docs.at(-1)), limit(10)))
  assert.equal(first.size, 10)
  assert.equal(second.size, 2)
  assert.equal((await getCountFromServer(all)).data().count, 12)
  const prefix = query(col, orderBy('titleNormalized'), startAt('volume 0'), endAt('volume 0\uf8ff'))
  assert.equal((await getCountFromServer(prefix)).data().count, 10)
  const filtered = query(col, where('status', '==', 'active'), where('genres', 'array-contains', 'fantasy'),
    orderBy('titleNormalized'), startAt('volume'), endAt('volume\uf8ff'))
  const filteredDocs = await getDocs(filtered)
  assert.deepEqual(filteredDocs.docs.map((entry) => entry.id),
    ['volume-01', 'volume-03', 'volume-05', 'volume-07', 'volume-09'])
  const sku = query(col, where('status', '==', 'draft'), where('genres', 'array-contains', 'fantasy'),
    orderBy('sku'), startAt('BK-1'), endAt('BK-1\uf8ff'))
  assert.deepEqual((await getDocs(sku)).docs.map((entry) => entry.id), ['volume-11'])
})
