import {
  collection, doc, endAt, getCountFromServer, getDoc, getDocs, limit,
  orderBy, query, runTransaction, serverTimestamp, startAfter, startAt,
  updateDoc, where,
} from 'firebase/firestore'
import { makeSku, normalizeTitle, productPageSize, validateProduct } from '../productValidation.js'
import { db } from './firestore.js'

const products = collection(db, 'products')
const inventoryStatuses = ['draft', 'active']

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
