import { useEffect, useState } from 'react'
import { clearCatalogCache, getActiveProductPage } from '../../products/services/productService.js'

export default function useStoreCatalog(search = '', genre = '', page = 1, enabled = true) {
  const [attempt, setAttempt] = useState(0)
  const [state, setState] = useState({ key: '', page: 0, items: [], pageCount: 1, error: '', loading: true })
  const key = `${search.trim().toLowerCase()}|${genre}|${page}`

  useEffect(() => {
    if (!enabled) return
    let active = true
    getActiveProductPage({ search, genre, page }).then(
      (result) => {
        if (active) setState({
          key, page, ...result,
          items: result.items.map((product) => ({ ...product, authors: product.author ? [product.author] : [] })),
          error: '', loading: false,
        })
      },
      (error) => { if (active) setState({ key, page, items: [], pageCount: 1, error: error.message, loading: false }) },
    )
    return () => { active = false }
  }, [key, page, attempt, search, genre, enabled])

  return {
    ...state,
    loading: enabled && (state.key !== key || state.page !== page || state.loading),
    retry: () => { clearCatalogCache(); setAttempt((value) => value + 1) },
  }
}
