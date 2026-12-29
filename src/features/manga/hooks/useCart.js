import { useEffect, useState } from 'react'
import sampleManga from '../sampleManga.js'

const storageKey = 'mangaquilla-cart'

function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey)) ?? {}
    return Object.fromEntries(sampleManga.flatMap(({ id }) => {
      const quantity = saved[id]
      return Number.isInteger(quantity) && quantity > 0 ? [[id, Math.min(quantity, 99)]] : []
    }))
  } catch {
    return {}
  }
}

export default function useCart() {
  const [quantities, setQuantities] = useState(loadCart)

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(quantities))
    } catch {
      // The cart still works in memory when storage is unavailable.
    }
  }, [quantities])

  function changeQuantity(product, difference) {
    setQuantities((current) => {
      const quantity = Math.max(0, Math.min((current[product.id] ?? 0) + difference, 99))
      const next = { ...current }
      if (quantity) next[product.id] = quantity
      else delete next[product.id]
      return next
    })
  }

  const items = sampleManga.filter(({ id }) => quantities[id]).map((product) => ({
    product,
    quantity: quantities[product.id],
  }))
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0)

  return { items, itemCount, changeQuantity }
}
