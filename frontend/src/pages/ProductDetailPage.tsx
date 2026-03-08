import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { Link } from 'react-router-dom'
import { CountdownTimer } from '../components/CountdownTimer'
import { useCart } from '../contexts/CartContext'
import { useProducts } from '../contexts/ProductContext'
import { getProductBySlug } from '../services/api'
import type { Product } from '../types'
import toast from 'react-hot-toast'

function formatPrice(n: number) {
  return new Intl.NumberFormat('vi-VN').format(n) + ' ₫'
}

export function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>()
  const { products } = useProducts()
  const { addItem } = useCart()
  const [product, setProduct] = useState<Product | null>(null)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)
  const [qty, setQty] = useState(1)
  const [mainImage, setMainImage] = useState('')

  useEffect(() => {
    if (!slug) {
      setNotFound(true)
      setLoading(false)
      return
    }
    const fromList = products.find((p) => p.slug === slug)
    if (fromList) {
      setProduct(fromList)
      setLoading(false)
      return
    }
    getProductBySlug(slug).then((res) => {
      if (res.success && res.data) setProduct(res.data)
      else setNotFound(true)
      setLoading(false)
    })
  }, [slug, products])

  useEffect(() => {
    if (product?.images?.length) setMainImage(product.images[0])
    else if (product?.thumbnail) setMainImage(product.thumbnail)
    else setMainImage('')
  }, [product?.id])

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-8">
        <div className="animate-pulse">
          <div className="aspect-square w-full max-w-md rounded-xl bg-surface-muted" />
          <div className="mt-4 h-8 w-2/3 rounded-md bg-surface-muted" />
          <div className="mt-2 h-4 w-1/2 rounded-md bg-surface-muted" />
        </div>
      </div>
    )
  }

  if (notFound || !product) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 text-center">
        <h1 className="text-2xl font-bold text-text-primary">Không tìm thấy sản phẩm</h1>
        <Link to="/" className="mt-4 inline-block text-primary hover:underline">
          ← Về trang chủ
        </Link>
      </div>
    )
  }

  const now = new Date()
  const onSale = product.salePrice > 0 && product.saleEndDate && new Date(product.saleEndDate) > now
  const price = onSale ? product.salePrice : product.price
  const outOfStock = product.stock <= 0
  const images = product.images?.length ? product.images : [product.thumbnail]

  const handleAddToCart = () => {
    if (outOfStock) {
      toast.error('Sản phẩm hết hàng')
      return
    }
    addItem(product, qty)
    toast.success('Đã thêm vào giỏ')
  }

  const handleBuyNow = () => {
    if (outOfStock) {
      toast.error('Sản phẩm hết hàng')
      return
    }
    addItem(product, qty)
    toast.success('Đã thêm vào giỏ')
    window.location.href = '/cart'
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="grid gap-8 lg:grid-cols-2">
        <div>
          <div className="aspect-square overflow-hidden rounded-xl bg-surface-muted">
            <img
              src={mainImage || images[0]}
              alt={product.name}
              className="h-full w-full object-cover"
            />
          </div>
          {images.length > 1 && (
            <div className="mt-3 flex gap-2 overflow-x-auto">
              {images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setMainImage(img)}
                  className={`h-16 w-16 flex-shrink-0 overflow-hidden rounded-lg border-2 ${
                    mainImage === img ? 'border-primary' : 'border-surface-border'
                  }`}
                >
                  <img src={img} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <h1 className="text-2xl font-bold text-text-primary">{product.name}</h1>
          <div className="mt-2 flex items-center gap-2">
            <span className="text-xl font-semibold text-primary">{formatPrice(price)}</span>
            {onSale && (
              <span className="text-sm text-text-muted line-through">{formatPrice(product.price)}</span>
            )}
          </div>
          {onSale && product.saleEndDate && (
            <div className="mt-3">
              <CountdownTimer endDate={product.saleEndDate} />
            </div>
          )}
          <p className="mt-2 text-sm text-text-muted">SKU: {product.sku}</p>
          <p className="mt-1 text-sm">
            {outOfStock ? (
              <span className="text-red-600 dark:text-red-400">Hết hàng</span>
            ) : (
              <span className="text-green-600 dark:text-green-400">Còn {product.stock} sản phẩm</span>
            )}
          </p>
          <p className="mt-4 text-text-primary">{product.description}</p>

          {product.specs?.length > 0 && (
            <div className="mt-6">
              <h3 className="font-medium text-text-primary">Thông số</h3>
              <div className="mt-2 flex flex-col gap-2">
                {product.specs.map(([k, v], i) => (
                  <div
                    key={i}
                    className="flex rounded-lg border border-surface-border bg-surface-muted/50 px-3 py-2"
                  >
                    <span className="min-w-[120px] font-medium text-text-primary">{k}</span>
                    <span className="text-text-muted">{v}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {product.features?.length > 0 && (
            <div className="mt-6">
              <h3 className="font-medium text-text-primary">Đặc điểm</h3>
              <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
                {product.features.map(([title, desc], i) => (
                  <div
                    key={i}
                    className="rounded-lg border border-surface-border p-3"
                  >
                    <p className="font-medium text-primary">{title}</p>
                    <p className="text-sm text-text-muted">{desc}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="sticky bottom-4 mt-8 rounded-xl border border-surface-border bg-surface-bg p-4">
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-2">
                <span className="text-sm text-text-muted">Số lượng:</span>
                <input
                  type="number"
                  min={1}
                  max={product.stock}
                  value={qty}
                  onChange={(e) => setQty(Math.max(1, parseInt(e.target.value, 10) || 1))}
                  className="w-16 rounded-lg border border-input-border bg-input-bg px-2 py-1 text-center text-input-text"
                />
              </div>
              <div className="flex gap-2">
                <button
                  onClick={handleAddToCart}
                  disabled={outOfStock}
                  className="rounded-lg bg-primary px-4 py-2 font-medium text-bg-dark hover:bg-primary/90 disabled:opacity-50"
                >
                  Thêm vào giỏ
                </button>
                <button
                  onClick={handleBuyNow}
                  disabled={outOfStock}
                  className="rounded-lg border border-primary px-4 py-2 font-medium text-primary hover:bg-primary/10 disabled:opacity-50"
                >
                  Mua ngay
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
