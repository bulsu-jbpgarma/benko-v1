import { Navigate, useLocation } from 'react-router'
import { useAuth } from '../context/useAuth.js'

export default function ProtectedRoute({ children }) {
  const { user } = useAuth()
  const location = useLocation()

  if (!user) {
    return <Navigate to="/sign-in" state={{ from: location.pathname + location.search + location.hash }} replace />
  }

  return children
}
