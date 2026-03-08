import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { HeroCarousel } from '../components/HeroCarousel'
import { ProductCard } from '../components/ProductCard'
import { SkeletonCard } from '../components/SkeletonCard'
import { useProducts } from '../contexts/ProductContext'
import type { SortOption } from '../types'
import { CATEGORIES } from '../types'

export function HomePage() {
  const { products, loading, error } = useProducts()
  const [searchParams] = useSearchParams()
  const search = searchParams.get('q') || ''
  const [filter, setFilter] = useState<string>('Tất cả')
  const [sort, setSort] = useState<SortOption>('newest')

  const filtered = useMemo(() => {
    let list = [...products]
    if (search.trim()) {
      const q = search.trim().toLowerCase()
      list = list.filter((p) => p.name.toLowerCase().includes(q) || (p.tags || []).some((t) => t.toLowerCase().includes(q)))
    }
    if (filter !== 'Tất cả') {
      if (filter === 'Hàng mới') list = list.filter((p) => (p.tags || []).includes('Hàng mới'))
      else if (filter === 'Bán chạy') list = list.filter((p) => (p.tags || []).includes('Bán chạy'))
      else if (filter === 'Giảm giá') {
        const now = new Date()
        list = list.filter((p) => p.salePrice > 0 && p.saleEndDate && new Date(p.saleEndDate) > now)
      } else list = list.filter((p) => p.category === filter)
    }
    if (sort === 'price-asc') list.sort((a, b) => (a.salePrice || a.price) - (b.salePrice || b.price))
    else if (sort === 'price-desc') list.sort((a, b) => (b.salePrice || b.price) - (a.salePrice || a.price))
    else if (sort === 'newest') list.sort((a, b) => b.id - a.id)
    return list
  }, [products, filter, sort, search])

  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      <HeroCarousel products={products} />

      <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              onClick={() => setFilter(c)}
              className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                filter === c
                  ? 'bg-primary text-bg-dark'
                  : 'bg-surface-muted text-text-muted hover:bg-surface-border'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value as SortOption)}
          className="rounded-lg border border-input-border bg-input-bg px-3 py-2 text-sm text-input-text"
        >
          <option value="newest">Mới nhất</option>
          <option value="price-asc">Giá tăng dần</option>
          <option value="price-desc">Giá giảm dần</option>
        </select>
      </div>

      {error && (
        <div className="mt-4 rounded-lg bg-red-100 p-4 text-red-700 dark:bg-red-900/30 dark:text-red-400">
          {error}
        </div>
      )}

      {loading && products.length === 0 ? (
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[...Array(8)].map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="mt-12 rounded-xl border border-surface-border bg-surface-muted p-12 text-center">
          <p className="text-text-muted">Không tìm thấy sản phẩm phù hợp.</p>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {filtered.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  )
}
