import { Link, Navigate, Outlet, useLocation } from 'react-router'
import { useAuth } from '../context/useAuth.js'
import { localAdminBypass } from '../devAdminBypass.js'

export default function AdminRoute() {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (localAdminBypass) {
    if (loading) return <main role="status" className="mx-auto max-w-7xl px-4 py-12 text-muted">Checking Firebase session…</main>
    return <Outlet />
  }
  if (loading) return <main role="status" className="mx-auto max-w-7xl px-4 py-12 text-muted">Checking admin access…</main>
  if (!user) {
    return <Navigate to="/sign-in" state={{ from: location.pathname + location.search + location.hash }} replace />
  }
  if (user.role !== 'admin') {
    return (
      <main className="mx-auto max-w-7xl px-4 py-12">
        <h1 className="font-display text-3xl font-bold">Admin access required</h1>
        <p className="mt-2 text-muted">This area is available only to BENKO administrators.</p>
        <Link to="/" className="mt-4 inline-flex min-h-11 items-center font-bold text-link underline">Back to storefront</Link>
      </main>
    )
  }

  return <Outlet />
}
