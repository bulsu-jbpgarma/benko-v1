import { useEffect, useState } from 'react'
import { collection, deleteDoc, doc, onSnapshot, serverTimestamp, setDoc } from 'firebase/firestore'
import { db } from '../../products/services/firestore.js'

const emptyIds = []

export default function useWishlist(uid) {
  const [state, setState] = useState({ uid: null, ids: [], loading: true, error: '' })

  useEffect(() => {
    if (!uid) return
    return onSnapshot(collection(db, 'profiles', uid, 'wishlist'),
      (snapshot) => setState({ uid, ids: snapshot.docs.map((entry) => entry.id), loading: false, error: '' }),
      () => setState({ uid, ids: [], loading: false, error: 'Could not load your wishlist.' }))
  }, [uid])

  return {
    wishlistIds: state.uid === uid ? state.ids : emptyIds,
    wishlistLoading: Boolean(uid) && (state.uid !== uid || state.loading),
    wishlistError: state.uid === uid ? state.error : '',
    toggleWishlist: async (productId) => {
      if (!uid || !/^[\w-]{1,120}$/.test(productId)) throw new Error('Sign in to save a product.')
      const ref = doc(db, 'profiles', uid, 'wishlist', productId)
      if (state.uid === uid && state.ids.includes(productId)) await deleteDoc(ref)
      else await setDoc(ref, { createdAt: serverTimestamp() })
    },
  }
}
