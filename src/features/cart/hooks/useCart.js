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
  const clearCart = useCallback(() => {
    setCart({})
    try { localStorage.removeItem(storageKey) } catch { /* Cart remains cleared in memory. */ }
  }, [])

  useEffect(() => {
    let active = true
    const ids = Object.keys(cart).filter((id) => !cart[id].product && !cart[id].resolved)
    if (ids.length) {
      Promise.all(ids.map(async (id) => [id, await getActiveProductById(id).catch(() => null)]))
        .then((entries) => {
          if (!active) return
          setCart((current) => {
            const next = { ...current }
            for (const [id, product] of entries) {
              if (!next[id] || next[id].product) continue
              next[id] = { ...next[id], product, resolved: true }
            }
            return next
          })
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
      const quantity = difference <= -(entry?.quantity ?? 0) ? 0
        : Math.max(0, Math.min((entry?.quantity ?? 0) + difference, product.stock ?? 0))
      const next = { ...current }
      if (quantity) next[product.id] = { quantity, title: title ?? entry?.title ?? '', product }
      else delete next[product.id]
      return next
    })
  }

  const cartEntries = Object.entries(cart).map(([id, entry]) => ({ id, ...entry }))
  const items = cartEntries.filter((entry) => entry.product && entry.quantity > 0)
  const resolving = cartEntries.some((entry) => !entry.resolved && !entry.product)
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0)

  return { items, cartEntries, resolving, itemCount, changeQuantity, clearCart }
}
