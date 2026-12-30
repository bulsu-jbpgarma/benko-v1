import {
  collection, doc, endAt, getCountFromServer, getDoc, getDocs, limit,
  orderBy, query, runTransaction, serverTimestamp, startAfter, startAt,
  updateDoc, where,
} from 'firebase/firestore'
import { makeSku, normalizeTitle, productPageSize, validateProduct } from '../productValidation.js'
import { db } from './firestore.js'

const products = collection(db, 'products')
const inventoryStatuses = ['draft', 'active']
const catalogCache = new Map()

export function clearCatalogCache() {
  catalogCache.clear()
}

function inventoryQuery(...constraints) {
  return query(products, where('status', 'in', inventoryStatuses), ...constraints)
}

async function count(queryRef) {
  const snapshot = await getCountFromServer(queryRef)
  return snapshot.data().count
}

export async function getInventoryStats() {
  const [total, inStock, lowStock, outOfStock] = await Promise.all([
    count(inventoryQuery()),
    count(inventoryQuery(where('stock', '>', 5))),
    count(inventoryQuery(where('stock', '>=', 1), where('stock', '<=', 5))),
    count(inventoryQuery(where('stock', '==', 0))),
  ])
  return { total, inStock, lowStock, outOfStock }
}

function notifyProductMutation() {
  catalogCache.clear()
  if (typeof window !== 'undefined') window.dispatchEvent(new Event('benko:products-changed'))
}

export class ProductValidationError extends Error {
  constructor(errors) {
    super('Check the highlighted product fields.')
    this.errors = errors
  }
}

function validated(input) {
  const { data, errors } = validateProduct(input)
  if (!data) throw new ProductValidationError(errors)
  return data
}

function searchQuery({ search = '', genre = '', status = '' }) {
  const text = search.trim()
  const skuSearch = text.toUpperCase().startsWith('BK-')
  const field = skuSearch ? 'sku' : 'titleNormalized'
  const prefix = skuSearch ? text.toUpperCase() : normalizeTitle(text)
  const filters = []
  if (status) filters.push(where('status', '==', status))
  if (genre) filters.push(where('genres', 'array-contains', genre.trim().toLowerCase()))
  filters.push(orderBy(field))
  if (prefix) filters.push(startAt(prefix), endAt(`${prefix}\uf8ff`))
  return query(products, ...filters)
}

export async function getProductPage(filters = {}, cursor = null) {
  const base = searchQuery(filters)
  const pageQuery = cursor ? query(base, startAfter(cursor), limit(productPageSize)) : query(base, limit(productPageSize))
  const snapshot = await getDocs(pageQuery)
  return {
    items: snapshot.docs.map((item) => ({ id: item.id, ...item.data() })),
    cursor: snapshot.docs.at(-1) ?? null,
  }
}

export async function getActiveProductPage({ search = '', genre = '', page = 1 } = {}) {
  const text = search.trim()
  const key = JSON.stringify([normalizeTitle(text), genre.trim().toLowerCase()])
  if (!catalogCache.has(key)) {
    if (catalogCache.size >= 20) catalogCache.delete(catalogCache.keys().next().value)
    catalogCache.set(key, { pages: [], cursor: null, pending: Promise.resolve(), total: null })
  }
  const cache = catalogCache.get(key)
  const constraints = [where('status', '==', 'active')]
  if (genre) constraints.push(where('genres', 'array-contains', genre.trim().toLowerCase()))
  const field = text ? 'titleNormalized' : 'createdAt'
  const orderedConstraints = [...constraints, orderBy(field, text ? 'asc' : 'desc')]
  if (text) {
    const prefix = normalizeTitle(text)
    orderedConstraints.push(startAt(prefix), endAt(`${prefix}\uf8ff`))
  }
  const base = query(products, ...orderedConstraints)
  const countQuery = query(products, ...constraints, ...(text
    ? [where(field, '>=', normalizeTitle(text)), where(field, '<=', `${normalizeTitle(text)}\uf8ff`)]
    : []))
  const work = cache.pending.then(async () => {
    if (cache.total === null) cache.total = (await getCountFromServer(countQuery)).data().count
    const pageCount = Math.max(1, Math.ceil(cache.total / productPageSize))
    const target = Math.min(Math.max(1, page), pageCount)
    while (cache.pages.length < target) {
      const snapshot = await getDocs(query(base, ...(cache.cursor ? [startAfter(cache.cursor)] : []), limit(productPageSize)))
      cache.pages.push(snapshot.docs.map((item) => ({ id: item.id, ...item.data() })))
      cache.cursor = snapshot.docs.at(-1) ?? cache.cursor
    }
    return { items: cache.pages[target - 1], pageCount, total: cache.total }
  })
  cache.pending = work.catch(() => {
    if (catalogCache.get(key) === cache) catalogCache.delete(key)
  })
  return work
}

export async function getActiveProductById(id) {
  const snapshot = await getDoc(doc(products, id))
  if (!snapshot.exists() || snapshot.data().status !== 'active') return null
  return { id: snapshot.id, ...snapshot.data() }
}

export async function getProductCount(filters = {}) {
  const snapshot = await getCountFromServer(searchQuery(filters))
  return snapshot.data().count
}

export async function getProductById(id) {
  const snapshot = await getDoc(doc(products, id))
  return snapshot.exists() ? { id: snapshot.id, ...snapshot.data() } : null
}

export async function createProduct(input) {
  const data = validated(input)
  const productRef = doc(products)
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const sku = makeSku()
    const skuRef = doc(db, 'productSkus', sku)
    try {
      await runTransaction(db, async (transaction) => {
        const reserved = await transaction.get(skuRef)
        if (reserved.exists()) throw new Error('sku-collision')
        transaction.set(productRef, {
          ...data, sku, createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
        })
        transaction.set(skuRef, { productId: productRef.id })
      })
      notifyProductMutation()
      return productRef.id
    } catch (error) {
      if (error.message !== 'sku-collision') throw error
    }
  }
  throw new Error('Could not reserve a unique SKU. Please try again.')
}

export async function updateProduct(id, input) {
  const data = validated(input)
  await updateDoc(doc(products, id), { ...data, updatedAt: serverTimestamp() })
  notifyProductMutation()
}

export async function archiveProduct(id) {
  await updateDoc(doc(products, id), { status: 'archived', updatedAt: serverTimestamp() })
  notifyProductMutation()
}
