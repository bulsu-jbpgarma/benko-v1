import { useCallback, useEffect, useState } from 'react'
import { getInventoryStats } from '../../products/services/productService.js'
import productErrorMessage from '../productErrorMessage.js'

export default function useInventoryStats() {
  const [state, setState] = useState({ stats: null, loading: true, error: '' })

  const load = useCallback(({ showLoading = true } = {}) => {
    let active = true
    if (showLoading) setState((current) => ({ ...current, loading: true, error: '' }))
    getInventoryStats().then(
      (stats) => { if (active) setState({ stats, loading: false, error: '' }) },
      (error) => { if (active) setState({ stats: null, loading: false, error: productErrorMessage(error) }) },
    )
    return () => { active = false }
  }, [])

  useEffect(() => {
    let cancel
    const timer = window.setTimeout(() => { cancel = load({ showLoading: false }) })
    const refresh = () => load()
    window.addEventListener('benko:products-changed', refresh)
    return () => {
      window.clearTimeout(timer)
      cancel?.()
      window.removeEventListener('benko:products-changed', refresh)
    }
  }, [load])

  return { ...state, retry: load }
}
