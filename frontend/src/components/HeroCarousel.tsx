import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { CountdownTimer } from './CountdownTimer'
import type { Product } from '../types'

function formatPrice(n: number) {
  return new Intl.NumberFormat('vi-VN').format(n) + ' ₫'
}

interface HeroCarouselProps {
  products: Product[]
}

export function HeroCarousel({ products }: HeroCarouselProps) {
  const [index, setIndex] = useState(0)
  const [mounted, setMounted] = useState(false)

  const featured = products.find((p) => p.isFeatured) || products[0]
  const bestSellers = products.filter((p) => (p.tags || []).includes('Bán chạy')).slice(0, 4)

  const slides: { type: 'featured' | 'bestseller'; products: Product[] }[] = []
  if (featured) slides.push({ type: 'featured', products: [featured] })
  if (bestSellers.length) slides.push({ type: 'bestseller', products: bestSellers })

  useEffect(() => {
    setMounted(true)
  }, [])

  const goPrev = () => setIndex((i) => (i === 0 ? slides.length - 1 : i - 1))
  const goNext = () => setIndex((i) => (i + 1) % slides.length)

  if (slides.length === 0) return null

  const slideWidth = 100 / slides.length

  return (
    <section
      className="relative flex overflow-hidden rounded-2xl"
      style={{
        background: 'linear-gradient(135deg, var(--color-bg-dark) 0%, rgba(4, 47, 46, 0.98) 50%, var(--color-bg-dark) 100%)',
        boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.06), 0 20px 40px -12px rgba(0,0,0,0.4)',
      }}
    >
      {/* Nền có chiều sâu – không phẳng */}
      <div
        className="absolute inset-0 opacity-40"
        style={{
          backgroundImage: 'radial-gradient(circle at 20% 80%, var(--color-primary) 0%, transparent 50%), radial-gradient(circle at 80% 20%, var(--color-secondary) 0%, transparent 40%)',
        }}
      />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_0%,rgba(0,0,0,0.2)_100%)]" />

      {slides.length > 1 && (
        <>
          <button
            onClick={goPrev}
            className="relative z-10 flex flex-shrink-0 items-center justify-center self-center rounded-full bg-white/20 px-3 py-3 text-white backdrop-blur-sm transition hover:bg-white/30 md:h-12 md:w-12"
            aria-label="Slide trước"
          >
            <svg className="h-5 w-5 md:h-6 md:w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
        </>
      )}

      <div className="min-w-0 flex-1 overflow-hidden">
        <div
          className={`flex transition-all duration-700 ease-out ${mounted ? 'opacity-100' : 'opacity-0'}`}
          style={{ width: `${slides.length * 100}%`, transform: `translateX(-${index * slideWidth}%)` }}
        >
        {slides.map((s, i) => (
          <div
            key={i}
            className="flex-shrink-0 px-6 py-10 md:px-12 md:py-16"
            style={{ width: `${slideWidth}%` }}
          >
            {s.type === 'featured' && s.products[0] ? (
              <div className="flex flex-col items-center gap-8 md:flex-row md:justify-between md:gap-12">
                <div className="order-2 text-center md:order-1 md:text-left">
                  {/* (a) Label */}
                  <p
                    className="text-xs font-semibold uppercase tracking-[0.2em]"
                    style={{ color: 'var(--color-primary)' }}
                  >
                    Siêu sale
                  </p>
                  {/* (b) Tiêu đề rõ, contrast cao */}
                  <h2
                    className="mt-3 text-3xl font-bold leading-tight md:text-4xl lg:text-5xl"
                    style={{
                      color: '#fff',
                      textShadow: '0 2px 20px rgba(0,0,0,0.4)',
                    }}
                  >
                    {s.products[0].name}
                  </h2>
                  <p className="mt-4 max-w-md text-base leading-relaxed opacity-90" style={{ color: 'rgba(255,255,255,0.85)' }}>
                    {s.products[0].description || 'Cây cảnh chất lượng, dễ chăm sóc – mang thiên nhiên vào không gian của bạn.'}
                  </p>
                  {/* (e) Hierarchy: giá */}
                  <div className="mt-5 flex flex-wrap items-baseline justify-center gap-3 md:justify-start">
                    <span className="text-2xl font-bold" style={{ color: 'var(--color-primary)' }}>
                      {formatPrice(s.products[0].salePrice > 0 ? s.products[0].salePrice : s.products[0].price)}
                    </span>
                    {s.products[0].salePrice > 0 && (
                      <span className="text-lg opacity-70 line-through">
                        {formatPrice(s.products[0].price)}
                      </span>
                    )}
                  </div>
                  {s.products[0].saleEndDate && s.products[0].salePrice > 0 && (
                    <div className="mt-4">
                      <CountdownTimer endDate={s.products[0].saleEndDate} className="justify-center md:justify-start" />
                    </div>
                  )}
                  {/* (c) CTA nổi bật */}
                  <Link
                    to={`/product/${s.products[0].slug}`}
                    className="mt-6 inline-flex items-center gap-2 rounded-xl px-6 py-3.5 font-bold transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]"
                    style={{
                      background: 'var(--color-primary)',
                      color: 'var(--color-bg-dark)',
                      boxShadow: '0 4px 20px rgba(19, 236, 128, 0.4)',
                    }}
                  >
                    Xem chi tiết
                    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                    </svg>
                  </Link>
                </div>
                {/* (d) Ảnh SP thu hút */}
                <Link
                  to={`/product/${s.products[0].slug}`}
                  className="order-1 block w-56 flex-shrink-0 overflow-hidden rounded-2xl md:w-72 lg:w-80"
                  style={{
                    boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)',
                  }}
                >
                  <div className="relative overflow-hidden rounded-2xl ring-2 ring-white/20">
                    <img
                      src={s.products[0].thumbnail || s.products[0].images?.[0]}
                      alt={s.products[0].name}
                      className="aspect-square w-full object-cover transition duration-500 hover:scale-110"
                    />
                  </div>
                </Link>
              </div>
            ) : (
              <div>
                {/* (a)(b) Label + Tiêu đề */}
                <div className="text-center">
                  <p
                    className="text-xs font-semibold uppercase tracking-[0.2em]"
                    style={{ color: 'var(--color-secondary)' }}
                  >
                    Được yêu thích
                  </p>
                  <h2
                    className="mt-2 text-2xl font-bold md:text-3xl"
                    style={{ color: '#fff', textShadow: '0 2px 16px rgba(0,0,0,0.3)' }}
                  >
                    Bán chạy nhất
                  </h2>
                  <p className="mt-2 text-sm opacity-80" style={{ color: 'rgba(255,255,255,0.9)' }}>
                    Khách hàng tin chọn – Chất lượng đã được kiểm chứng
                  </p>
                </div>
                {/* (e) Hierarchy: products với name → giá */}
                <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
                  {s.products.map((p) => (
                    <Link
                      key={p.id}
                      to={`/product/${p.slug}`}
                      className="group overflow-hidden rounded-xl bg-white/5 p-4 backdrop-blur-sm transition-all duration-300 hover:bg-white/15 hover:ring-2 hover:ring-white/30 dark:bg-white/5 dark:hover:bg-white/15"
                    >
                      {/* (d) Ảnh SP thu hút */}
                      <div className="overflow-hidden rounded-lg ring-1 ring-white/10">
                        <img
                          src={p.thumbnail || p.images?.[0]}
                          alt={p.name}
                          className="aspect-square w-full object-cover transition duration-500 group-hover:scale-110"
                        />
                      </div>
                      <p className="mt-3 line-clamp-2 text-sm font-medium" style={{ color: '#fff' }}>
                        {p.name}
                      </p>
                      <p className="mt-1.5 text-sm font-bold" style={{ color: 'var(--color-primary)' }}>
                        {formatPrice(p.salePrice > 0 ? p.salePrice : p.price)}
                      </p>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}
        </div>
      </div>

      {slides.length > 1 && (
        <>
          <button
            onClick={goNext}
            className="relative z-10 flex flex-shrink-0 items-center justify-center self-center rounded-full bg-white/20 px-3 py-3 text-white backdrop-blur-sm transition hover:bg-white/30 md:h-12 md:w-12"
            aria-label="Slide sau"
          >
            <svg className="h-5 w-5 md:h-6 md:w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </>
      )}

      {slides.length > 1 && (
        <div className="absolute bottom-6 left-0 right-0 flex justify-center gap-2">
            {slides.map((_, i) => (
              <button
                key={i}
                onClick={() => setIndex(i)}
                className={`h-2 rounded-full transition-all duration-300 ${
                  i === index ? 'w-8 opacity-100' : 'w-2 opacity-50 hover:opacity-70'
                }`}
                style={{ background: i === index ? 'var(--color-primary)' : 'rgba(255,255,255,0.5)' }}
                aria-label={`Slide ${i + 1}`}
              />
            ))}
        </div>
      )}
    </section>
  )
}
