import { useEffect, useMemo, useState } from 'react'
import { DEMO_EMAIL } from '../demoCredentials.js'
import { AuthContext } from './authContext.js'

const storageKey = 'benko-session'

function loadUser() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey))
    return saved?.email?.toLowerCase() === DEMO_EMAIL ? { email: DEMO_EMAIL } : null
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
    signIn: (email) => {
      if (String(email).trim().toLowerCase() !== DEMO_EMAIL) return false
      setUser({ email: DEMO_EMAIL })
      return true
    },
    signOut: () => setUser(null),
  }), [user])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
