import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { getProducts } from '../services/api'
import type { Product } from '../types'

const CACHE_KEY = 'products_cache'
const CACHE_TTL = 3 * 60 * 1000

const ProductContext = createContext<{
  products: Product[]
  loading: boolean
  error: string | null
  refetch: () => Promise<void>
} | null>(null)

export function ProductProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState<Product[]>(() => {
    try {
      const s = sessionStorage.getItem(CACHE_KEY)
      if (!s) return []
      const { data, ts } = JSON.parse(s)
      if (Date.now() - ts < CACHE_TTL) return data || []
    } catch {}
    return []
  })
  const [loading, setLoading] = useState(products.length === 0)
  const [error, setError] = useState<string | null>(null)

  const fetchProducts = useCallback(async () => {
    if (products.length === 0) setLoading(true)
    setError(null)
    const res = await getProducts()
    if (res.success && res.data) {
      setProducts(res.data)
      try {
        sessionStorage.setItem(CACHE_KEY, JSON.stringify({ data: res.data, ts: Date.now() }))
      } catch {}
    } else {
      setError(res.error || 'Lỗi tải sản phẩm')
      if (products.length === 0) setProducts([])
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    fetchProducts()
  }, [fetchProducts])

  useEffect(() => {
    const onFocus = () => fetchProducts()
    window.addEventListener('focus', onFocus)
    return () => window.removeEventListener('focus', onFocus)
  }, [fetchProducts])

  return (
    <ProductContext.Provider value={{ products, loading, error, refetch: fetchProducts }}>
      {children}
    </ProductContext.Provider>
  )
}

export function useProducts() {
  const ctx = useContext(ProductContext)
  if (!ctx) throw new Error('useProducts must be used within ProductProvider')
  return ctx
}
