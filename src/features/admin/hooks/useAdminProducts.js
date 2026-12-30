import { useEffect, useMemo, useRef, useState } from 'react'
import { getProductCount, getProductPage } from '../../products/services/productService.js'
import productErrorMessage from '../productErrorMessage.js'

export default function useAdminProducts(search, genre, status, page) {
  const [revision, setRevision] = useState(0)
  const [result, setResult] = useState({ key: '', page: 0, items: [], total: null, error: '', loading: true })
  const cache = useRef({ key: '', pages: new Map(), total: null })
  const filters = useMemo(() => ({ search: search.trim(), genre: genre.trim(), status }), [search, genre, status])
  const key = JSON.stringify([filters.search.toLowerCase(), filters.genre.toLowerCase(), status])
  // The list is read on demand, not watched; cached pages make Previous free until a mutation invalidates them.
  useEffect(() => {
    let active = true
    if (cache.current.key !== key) cache.current = { key, pages: new Map(), total: null }
    const saved = cache.current.pages.get(page)
    if (saved) {
      setResult({ key, page, items: saved.items, total: cache.current.total, loading: false, error: '' })
      return () => { active = false }
    }
    const previous = cache.current.pages.get(page - 1)
    if (page > 1 && !previous?.cursor) {
      setResult({ key, page, items: [], total: cache.current.total, loading: false, error: 'Reload the first page and try again.' })
      return () => { active = false }
    }
    setResult({ key, page, items: [], total: cache.current.total, loading: true, error: '' })
    const pendingTotal = cache.current.total === null ? getProductCount(filters) : Promise.resolve(cache.current.total)
    Promise.all([getProductPage(filters, previous?.cursor), pendingTotal]).then(
      ([response, total]) => {
        if (!active) return
        cache.current.pages.set(page, response)
        cache.current.total = total
        setResult({ key, page, items: response.items, total, loading: false, error: '' })
      },
      (error) => {
        if (active) setResult({ key, page, items: [], total: cache.current.total, loading: false, error: productErrorMessage(error) })
      },
    )
    return () => { active = false }
  }, [key, page, revision, filters])

  function refresh() {
    cache.current = { key: '', pages: new Map(), total: null }
    setRevision((value) => value + 1)
  }

  return result.key === key && result.page === page
    ? { ...result, refresh }
    : { key, page, items: [], total: null, loading: true, error: '', refresh }
}
