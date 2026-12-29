import { useEffect, useRef, useState } from 'react'
import AuthLayout from './layouts/AuthLayout.jsx'
import AuthForm from './features/auth/components/AuthForm.jsx'
import HomePage from './features/manga/pages/HomePage.jsx'

function getPage() {
  const hash = window.location.hash
  if (hash === '#sign-in' || hash === '#sign-up') return hash.slice(1)
  return 'home'
}

export default function App() {
  const [page, setPage] = useState(getPage)
  const signingUp = page === 'sign-up'
  const previousPage = useRef(page)
  const titleRef = useRef(null)

  useEffect(() => {
    function handlePageChange() {
      setPage(getPage())
    }

    window.addEventListener('hashchange', handlePageChange)
    return () => window.removeEventListener('hashchange', handlePageChange)
  }, [])

  useEffect(() => {
    const titles = { home: 'Manga Bookstore', 'sign-in': 'Sign in', 'sign-up': 'Create an account' }
    document.title = `${titles[page]} | Mangaquilla`
    if (previousPage.current !== page) {
      titleRef.current?.focus()
      previousPage.current = page
    }
  }, [page])

  if (page === 'home') return <HomePage titleRef={titleRef} />

  return (
    <AuthLayout>
      <AuthForm key={page} signingUp={signingUp} titleRef={titleRef} />
    </AuthLayout>
  )
}
