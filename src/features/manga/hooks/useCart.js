import { useCallback, useEffect, useState } from 'react'
import { getCartProduct } from '../products.js'

const storageKey = 'benko-cart'

function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey)) ?? {}
    return Object.fromEntries(Object.entries(saved).flatMap(([id, entry]) => {
      const product = getCartProduct(id)
      const quantity = typeof entry === 'number' ? entry : entry?.quantity
      if (!product?.stock || !Number.isInteger(quantity) || quantity <= 0) return []
      const title = typeof entry?.title === 'string' ? entry.title : ''
      return [[product.id, { quantity: Math.min(quantity, product.stock), title }]]
    }))
  } catch {
    return {}
  }
}

export default function useCart() {
  const [cart, setCart] = useState(loadCart)
  const clearCart = useCallback(() => setCart({}), [])

  useEffect(() => {
    try {
      if (Object.keys(cart).length) localStorage.setItem(storageKey, JSON.stringify(cart))
      else localStorage.removeItem(storageKey)
    } catch {
      // The cart still works in memory when storage is unavailable.
    }
  }, [cart])

  function changeQuantity(product, difference, title) {
    setCart((current) => {
      const entry = current[product.id]
      const quantity = Math.max(0, Math.min((entry?.quantity ?? 0) + difference, product.stock))
      const next = { ...current }
      if (quantity) next[product.id] = { quantity, title: title ?? entry?.title ?? '' }
      else delete next[product.id]
      return next
    })
  }

  const items = Object.entries(cart).map(([id, entry]) => ({ product: getCartProduct(id), ...entry }))
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0)

  return { items, itemCount, changeQuantity, clearCart }
}
