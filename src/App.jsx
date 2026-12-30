import { lazy, Suspense, useEffect } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router'
import Toaster from './components/ui/Sonner.jsx'
import AuthForm from './features/auth/components/AuthForm.jsx'
import AdminRoute from './features/auth/components/AdminRoute.jsx'
import ProtectedRoute from './features/auth/components/ProtectedRoute.jsx'
import { AuthProvider } from './features/auth/context/AuthContext.jsx'
import AccountSettingsLayout from './features/auth/components/AccountSettingsLayout.jsx'
import ProfilePage from './features/auth/pages/ProfilePage.jsx'
import AddressesPage from './features/auth/pages/AddressesPage.jsx'
import CustomerOrdersPage from './features/orders/pages/CustomerOrdersPage.jsx'
import HomePage from './features/manga/pages/HomePage.jsx'
import ProductDetailsPage from './features/manga/pages/ProductDetailsPage.jsx'
import NotFoundPage from './features/manga/pages/NotFoundPage.jsx'
import CartPage from './features/cart/pages/CartPage.jsx'
import CheckoutPage from './features/orders/pages/CheckoutPage.jsx'
import OrderConfirmationPage from './features/orders/pages/OrderConfirmationPage.jsx'

const AdminLayout = lazy(() => import('./layouts/AdminLayout.jsx'))
const OverviewPage = lazy(() => import('./features/admin/pages/OverviewPage.jsx'))
const ProductsPage = lazy(() => import('./features/admin/pages/ProductsPage.jsx'))
const ProductEditorPage = lazy(() => import('./features/admin/pages/ProductEditorPage.jsx'))
const ProductViewPage = lazy(() => import('./features/admin/pages/ProductViewPage.jsx'))
const OrdersPage = lazy(() => import('./features/admin/pages/OrdersPage.jsx'))
const OrderDetailsPage = lazy(() => import('./features/admin/pages/OrderDetailsPage.jsx'))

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
          <Route path="/account" element={<ProtectedRoute><AccountSettingsLayout /></ProtectedRoute>}>
            <Route index element={<Navigate to="/account/profile" replace />} />
            <Route path="profile" element={<ProfilePage />} />
            <Route path="addresses" element={<AddressesPage />} />
            <Route path="orders" element={<CustomerOrdersPage />} />
          </Route>
          <Route path="/account/orders/:orderId" element={<ProtectedRoute><OrderConfirmationPage history /></ProtectedRoute>} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/checkout" element={<ProtectedRoute><CheckoutPage /></ProtectedRoute>} />
          <Route path="/orders/:orderId/confirmation" element={<ProtectedRoute><OrderConfirmationPage /></ProtectedRoute>} />
          <Route path="/admin" element={<AdminRoute />}>
            <Route element={<Suspense fallback={<main role="status" className="p-8 text-muted">Loading admin workspace…</main>}><AdminLayout /></Suspense>}>
              <Route index element={<OverviewPage />} />
              <Route path="products" element={<ProductsPage />} />
              <Route path="products/new" element={<ProductEditorPage />} />
              <Route path="products/:id" element={<ProductViewPage />} />
              <Route path="products/:id/edit" element={<ProductEditorPage />} />
              <Route path="orders" element={<OrdersPage />} />
              <Route path="orders/:orderId" element={<OrderDetailsPage />} />
            </Route>
          </Route>
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
