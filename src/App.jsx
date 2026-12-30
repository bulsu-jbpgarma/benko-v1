import { useEffect } from 'react'
import { BrowserRouter, Route, Routes, useLocation, useNavigate } from 'react-router'
import Toaster from './components/ui/Sonner.jsx'
import AuthForm from './features/auth/components/AuthForm.jsx'
import AdminRoute from './features/auth/components/AdminRoute.jsx'
import ProtectedRoute from './features/auth/components/ProtectedRoute.jsx'
import { AuthProvider } from './features/auth/context/AuthContext.jsx'
import AccountPage from './features/auth/pages/AccountPage.jsx'
import HomePage from './features/manga/pages/HomePage.jsx'
import ProductDetailsPage from './features/manga/pages/ProductDetailsPage.jsx'
import NotFoundPage from './features/manga/pages/NotFoundPage.jsx'
import CheckoutPage from './features/manga/pages/CheckoutPage.jsx'

const legacyRoutes = { '#home': '/', '#sign-in': '/sign-in', '#sign-up': '/sign-up' }

function LegacyHashRedirect() {
  const navigate = useNavigate()
  const { pathname, hash } = useLocation()

  useEffect(() => {
    if (pathname !== '/') return
    const path = legacyRoutes[hash]
    if (path) navigate(path, { replace: true })
  }, [pathname, hash, navigate])

  return null
}

function ScrollToTop() {
  const { pathname, hash } = useLocation()

  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0)
      return
    }

    const timer = window.setTimeout(() => {
      document.getElementById(hash.slice(1))?.scrollIntoView({ block: 'start' })
      if (window.location.pathname === pathname && window.location.hash === hash) {
        window.history.replaceState(null, '', `${pathname}${window.location.search}`)
      }
    }, 120)
    return () => window.clearTimeout(timer)
  }, [pathname, hash])

  return null
}

// Temporary route content for Phase 1; the dashboard and product UI arrive in Phase 2.
function AdminPlaceholder() {
  return (
    <main className="mx-auto max-w-7xl px-4 py-12">
      <h1 className="font-display text-3xl font-bold">BENKO admin</h1>
      <p className="mt-2 text-muted">Admin access is ready. Inventory management is coming next.</p>
    </main>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Toaster id="storefront" />
        <LegacyHashRedirect />
        <ScrollToTop />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/products/:id" element={<ProductDetailsPage />} />
          <Route path="/sign-in" element={<AuthForm signingUp={false} />} />
          <Route path="/sign-up" element={<AuthForm signingUp />} />
          <Route path="/account" element={<ProtectedRoute><AccountPage /></ProtectedRoute>} />
          <Route path="/account/orders" element={<ProtectedRoute><AccountPage orders /></ProtectedRoute>} />
          <Route path="/cart" element={<ProtectedRoute><HomePage openCart /></ProtectedRoute>} />
          <Route path="/checkout" element={<ProtectedRoute><CheckoutPage /></ProtectedRoute>} />
          <Route path="/admin" element={<AdminRoute />}>
            <Route index element={<AdminPlaceholder />} />
            <Route path="products" element={<AdminPlaceholder />} />
            <Route path="products/new" element={<AdminPlaceholder />} />
            <Route path="products/:id/edit" element={<AdminPlaceholder />} />
          </Route>
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
