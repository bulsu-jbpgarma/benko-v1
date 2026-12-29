import { useEffect, useState } from 'react'
import { mangaSearchKey, searchManga } from '../services/mangaDex.js'

export default function useMangaCatalog(title = '', enabled = true, page = 1) {
  const [attempt, setAttempt] = useState(0)
  const [response, setResponse] = useState(null)
  const query = mangaSearchKey(title)

  useEffect(() => {
    if (!enabled) return
    let current = true

    function load() {
      searchManga(query, page).then(
        (result) => { if (current) setResponse({ query, page, attempt, ...result, error: '' }) },
        (error) => { if (current) setResponse({ query, page, attempt, items: [], error: error.message }) },
      )
    }

    const timer = query ? window.setTimeout(load, 500) : undefined
    if (!query) load()

    return () => {
      current = false
      window.clearTimeout(timer)
    }
  }, [query, page, attempt, enabled])

  const settled = enabled && response?.query === query && response.page === page && response.attempt === attempt
  return {
    items: settled ? response.items : [],
    error: settled ? response.error : '',
    pageCount: settled ? response.pageCount : undefined,
    loading: enabled && !settled,
    retry: () => setAttempt((value) => value + 1),
  }
}
