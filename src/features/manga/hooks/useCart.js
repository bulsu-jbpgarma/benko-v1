import { useCallback, useEffect, useState } from 'react'
import { getActiveProductById } from '../../products/services/productService.js'

const storageKey = 'benko-cart'

export default function useCart() {
  const [cart, setCart] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey)) ?? {}
      return Object.fromEntries(Object.entries(saved).map(([id, entry]) => [id, {
        quantity: typeof entry === 'number' ? entry : entry?.quantity,
        title: typeof entry?.title === 'string' ? entry.title : '',
        product: null,
      }]))
    } catch {
      return {}
    }
  })
  const clearCart = useCallback(() => setCart({}), [])

  useEffect(() => {
    let active = true
    const ids = Object.keys(cart).filter((id) => !cart[id].product)
    if (ids.length) {
      Promise.all(ids.map(async (id) => [id, await getActiveProductById(id).catch(() => null)]))
        .then((entries) => {
          if (!active) return
          setCart((current) => Object.fromEntries(entries.flatMap(([id, product]) => {
            const entry = current[id]
            if (!product || !entry?.quantity) return []
            return [[id, { ...entry, quantity: Math.min(entry.quantity, product.stock), product }]]
          }).filter(([, entry]) => entry.quantity > 0)))
        })
    }
    return () => { active = false }
  }, [cart])

  useEffect(() => {
    try {
      const persisted = Object.fromEntries(Object.entries(cart).map(([id, entry]) => [id, {
        quantity: entry.quantity, title: entry.title,
      }]))
      if (Object.keys(persisted).length) localStorage.setItem(storageKey, JSON.stringify(persisted))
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
      if (quantity) next[product.id] = { quantity, title: title ?? entry?.title ?? '', product }
      else delete next[product.id]
      return next
    })
  }

  const items = Object.entries(cart).filter(([, entry]) => entry.product).map(([, entry]) => entry)
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0)

  return { items, itemCount, changeQuantity, clearCart }
}
