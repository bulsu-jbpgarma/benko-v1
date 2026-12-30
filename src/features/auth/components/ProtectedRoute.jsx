import { Navigate, useLocation } from 'react-router'
import { useAuth } from '../context/useAuth.js'

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) return <main role="status" className="mx-auto max-w-7xl px-4 py-12 text-muted">Checking your session…</main>

  if (!user) {
    return <Navigate to="/sign-in" state={{ from: location.pathname + location.search + location.hash }} replace />
  }

  return children
}
