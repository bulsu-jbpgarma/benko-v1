import { useEffect, useMemo, useState } from 'react'
import { AuthContext } from './authContext.js'

const storageKey = 'benko-session'

function loadUser() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey))
    return typeof saved?.email === 'string' && saved.email ? { email: saved.email } : null
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(loadUser)

  useEffect(() => {
    try {
      if (user) localStorage.setItem(storageKey, JSON.stringify(user))
      else localStorage.removeItem(storageKey)
    } catch {
      // The demo session still works in memory when storage is unavailable.
    }
  }, [user])

  const value = useMemo(() => ({
    user,
    signIn: (email) => setUser({ email: String(email).trim() }),
    signOut: () => setUser(null),
  }), [user])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
