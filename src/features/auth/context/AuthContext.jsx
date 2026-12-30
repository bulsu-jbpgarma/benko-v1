import { useEffect, useState } from 'react'
import {
  browserLocalPersistence,
  browserSessionPersistence,
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  getIdTokenResult,
  onIdTokenChanged,
  setPersistence,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut as firebaseSignOut,
} from 'firebase/auth'
import { toast } from 'sonner'
import { AuthContext } from './authContext.js'
import { auth } from '../firebase.js'
import useCart from '../../cart/hooks/useCart.js'
import useWishlist from '../hooks/useWishlist.js'
import { getActiveProductById } from '../../products/services/productService.js'

function publicUser(firebaseUser, role = 'customer') {
  if (!firebaseUser) return null
  return {
    uid: firebaseUser.uid,
    email: firebaseUser.email,
    displayName: firebaseUser.displayName,
    photoURL: firebaseUser.photoURL,
    role,
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const { items, cartEntries, resolving, itemCount, changeQuantity, clearCart } = useCart()
  const wishlist = useWishlist(user?.uid)

  useEffect(() => {
    let active = true
    const unsubscribe = onIdTokenChanged(auth, async (firebaseUser) => {
      setLoading(true)
      try {
        localStorage.removeItem('benko-session')
        const owner = localStorage.getItem('benko-cart-owner')
        if (!firebaseUser || owner !== firebaseUser.uid) clearCart()
        if (firebaseUser) localStorage.setItem('benko-cart-owner', firebaseUser.uid)
        else localStorage.removeItem('benko-cart-owner')
      } catch {
        if (!firebaseUser) clearCart()
      }
      // A missing claim is a customer; only a trusted Admin SDK can grant admin.
      let role = 'customer'
      if (firebaseUser) {
        try {
          const token = await getIdTokenResult(firebaseUser)
          if (token.claims.admin === true) role = 'admin'
        } catch {
          // Fail closed on claim lookup errors; never infer admin from email.
        }
      }
      if (!active || auth.currentUser !== firebaseUser) return
      setUser(publicUser(firebaseUser, role))
      setLoading(false)
    }, () => {
      if (!active) return
      clearCart()
      setUser(null)
      setLoading(false)
    })
    return () => {
      active = false
      unsubscribe()
    }
  }, [clearCart])

  function addToCart(product, quantity, title) {
    if (!product?.stock || !Number.isSafeInteger(quantity) || quantity <= 0) return false

    const inCart = items.find((item) => item.product.id === product.id)?.quantity ?? 0
    const added = Math.min(quantity, product.stock - inCart)
    if (added <= 0) return false

    changeQuantity(product, added, title)
    toast.success(added === 1 ? 'Added to your cart.' : `Added ${added} copies to your cart.`, { toasterId: 'storefront' })
    return true
  }

  async function completeSignIn(intent) {
    const product = intent?.type === 'add-to-cart' && typeof intent.productId === 'string'
      ? await getActiveProductById(intent.productId).catch(() => null) : null
    const added = product && addToCart(product, intent.quantity ?? 1, intent.title)
    if (!added) toast.success('Signed in successfully.', { toasterId: 'storefront' })
  }

  const value = {
    user,
    loading,
    ...wishlist,
    syncDisplayName: (displayName) => setUser((current) => current ? { ...current, displayName } : current),
    items: user && !loading ? items : [],
    cartEntries: user && !loading ? cartEntries : [],
    cartResolving: user && !loading ? resolving : false,
    itemCount: user && !loading ? itemCount : 0,
    clearCart,
    changeQuantity: (product, difference, title) => {
      if (auth.currentUser && !loading) changeQuantity(product, difference, title)
    },
    addToCart: (product, quantity, title) => Boolean(auth.currentUser) && !loading && addToCart(product, quantity, title),
    signIn: async (email, password, remember, intent) => {
      await setPersistence(auth, remember ? browserLocalPersistence : browserSessionPersistence)
      const credential = await signInWithEmailAndPassword(auth, email, password)
      await completeSignIn(intent)
      return credential.user
    },
    signUp: async (email, password, intent) => {
      await setPersistence(auth, browserLocalPersistence)
      const credential = await createUserWithEmailAndPassword(auth, email, password)
      await completeSignIn(intent)
      return credential.user
    },
    signInWithGoogle: async (remember, intent) => {
      await setPersistence(auth, remember ? browserLocalPersistence : browserSessionPersistence)
      const credential = await signInWithPopup(auth, new GoogleAuthProvider())
      await completeSignIn(intent)
      return credential.user
    },
    signOut: async () => {
      try {
        await firebaseSignOut(auth)
        clearCart()
        toast.success('Signed out.', { toasterId: 'storefront' })
        return true
      } catch {
        toast.error('Could not sign out. Please try again.', { toasterId: 'storefront' })
        return false
      }
    },
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
