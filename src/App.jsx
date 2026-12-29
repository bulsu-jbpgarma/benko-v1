import { useEffect } from 'react'
import { BrowserRouter, Route, Routes, useLocation, useNavigate } from 'react-router'
import AuthForm from './features/auth/components/AuthForm.jsx'
import ProtectedRoute from './features/auth/components/ProtectedRoute.jsx'
import { AuthProvider } from './features/auth/context/AuthContext.jsx'
import AccountPage from './features/auth/pages/AccountPage.jsx'
import HomePage from './features/manga/pages/HomePage.jsx'
import NotFoundPage from './features/manga/pages/NotFoundPage.jsx'

const legacyRoutes = { '#home': '/', '#sign-in': '/sign-in', '#sign-up': '/sign-up' }

function LegacyHashRedirect() {
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    const hash = window.location.hash
    if (!hash) return

    const path = legacyRoutes[hash]
    if (path) {
      navigate(path, { replace: true })
      return
    }

    if (location.pathname !== '/') {
      navigate({ pathname: '/', hash }, { replace: true })
      return
    }

    const timer = window.setTimeout(() => {
      document.getElementById(hash.slice(1))?.scrollIntoView({ block: 'start' })
    }, 120)
    return () => window.clearTimeout(timer)
  }, [location.pathname, navigate])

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
    }, 120)
    return () => window.clearTimeout(timer)
  }, [pathname, hash])

  return null
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <LegacyHashRedirect />
        <ScrollToTop />
        <Routes>
          <Route path="/" element={<ProtectedRoute><HomePage /></ProtectedRoute>} />
          <Route path="/sign-in" element={<AuthForm signingUp={false} />} />
          <Route path="/sign-up" element={<AuthForm signingUp />} />
          <Route path="/account" element={<ProtectedRoute><AccountPage /></ProtectedRoute>} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
