import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { DEMO_EMAIL } from '../demoCredentials.js'
import { AuthContext } from './authContext.js'
import useCart from '../../manga/hooks/useCart.js'
import { getCartProduct } from '../../manga/products.js'

const storageKey = 'benko-session'

function loadUser() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey))
    if (saved?.email?.toLowerCase() !== DEMO_EMAIL) return null
    return {
      email: DEMO_EMAIL,
      displayName: typeof saved.displayName === 'string' ? saved.displayName.trim() : '',
      username: typeof saved.username === 'string' ? saved.username.trim() : '',
    }
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(loadUser)
  const { items, itemCount, changeQuantity, clearCart } = useCart()

  useEffect(() => {
    try {
      if (user) localStorage.setItem(storageKey, JSON.stringify(user))
      else localStorage.removeItem(storageKey)
    } catch {
      // The demo session still works in memory when storage is unavailable.
    }
  }, [user])

  function addToCart(product, quantity, title) {
    if (!product?.stock || !Number.isSafeInteger(quantity) || quantity <= 0) return false

    const inCart = items.find((item) => item.product.id === product.id)?.quantity ?? 0
    const added = Math.min(quantity, product.stock - inCart)
    if (added <= 0) return false

    changeQuantity(product, added, title)
    toast.success(added === 1 ? 'Added to your cart.' : `Added ${added} copies to your cart.`, { toasterId: 'storefront' })
    return true
  }

  const value = {
    user,
    items: user ? items : [],
    itemCount: user ? itemCount : 0,
    changeQuantity: (product, difference, title) => {
      if (user) changeQuantity(product, difference, title)
    },
    addToCart: (product, quantity, title) => Boolean(user) && addToCart(product, quantity, title),
    signIn: (email, intent) => {
      if (String(email).trim().toLowerCase() !== DEMO_EMAIL) return false
      setUser(user ?? { email: DEMO_EMAIL })
      const added = intent?.type === 'add-to-cart' && typeof intent.productId === 'string'
        && addToCart(getCartProduct(intent.productId), intent.quantity ?? 1, intent.title)
      if (!added) {
        toast.success('Signed in successfully.', { toasterId: 'storefront' })
      }
      return true
    },
    signOut: () => {
      clearCart()
      setUser(null)
      toast.success('Signed out.', { toasterId: 'storefront' })
    },
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
