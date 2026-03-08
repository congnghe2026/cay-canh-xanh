import { Link } from 'react-router-dom'
import { CountdownTimer } from './CountdownTimer'
import type { Product } from '../types'
import { useCart } from '../contexts/CartContext'
import toast from 'react-hot-toast'

interface ProductCardProps {
  product: Product
}

function formatPrice(n: number) {
  return new Intl.NumberFormat('vi-VN').format(n) + ' ₫'
}

export function ProductCard({ product }: ProductCardProps) {
  const { addItem } = useCart()
  const now = new Date()
  const onSale = product.salePrice > 0 && product.saleEndDate && new Date(product.saleEndDate) > now
  const price = onSale ? product.salePrice : product.price
  const outOfStock = product.stock <= 0

  const tags = product.tags || []
  const showTag = tags.find((t) => ['Hàng mới', 'Bán chạy', 'Giảm giá'].includes(t))

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault()
    if (outOfStock) {
      toast.error('Sản phẩm hết hàng')
      return
    }
    addItem(product)
    toast.success('Đã thêm vào giỏ')
  }

  const handleBuyNow = (e: React.MouseEvent) => {
    e.preventDefault()
    if (outOfStock) {
      toast.error('Sản phẩm hết hàng')
      return
    }
    addItem(product)
    toast.success('Đã thêm vào giỏ')
    window.location.href = '/cart'
  }

  return (
    <Link
      to={`/product/${product.slug}`}
      className="group block rounded-xl border border-surface-border bg-surface-bg p-4 transition hover:border-primary/50"
    >
      <div className="relative aspect-square w-full overflow-hidden rounded-lg bg-surface-muted">
        <img
          src={product.thumbnail || product.images?.[0]}
          alt={product.name}
          className="h-full w-full object-cover transition group-hover:scale-105"
        />
        {showTag && (
          <span className="absolute left-2 top-2 rounded-md bg-primary px-2 py-0.5 text-xs font-medium text-bg-dark">
            {showTag}
          </span>
        )}
        {onSale && (
          <span className="absolute right-2 top-2 rounded-md bg-secondary px-2 py-0.5 text-xs font-medium text-white">
            -{Math.round((1 - product.salePrice / product.price) * 100)}%
          </span>
        )}
        {onSale && product.saleEndDate && (
          <div className="absolute bottom-2 left-2 right-2 rounded-lg bg-black/75 px-2 py-1.5 backdrop-blur-sm">
            <CountdownTimer endDate={product.saleEndDate} />
          </div>
        )}
      </div>
      <h3 className="mt-2 line-clamp-2 font-medium text-text-primary">{product.name}</h3>
      <div className="mt-1 flex items-center gap-2">
        <span className="font-semibold text-primary">{formatPrice(price)}</span>
        {onSale && (
          <span className="text-sm text-text-muted line-through">{formatPrice(product.price)}</span>
        )}
      </div>
      <div className="mt-3 flex gap-2">
        <button
          onClick={handleAddToCart}
          disabled={outOfStock}
          className="flex-1 rounded-lg bg-primary px-3 py-2 text-sm font-medium text-bg-dark transition hover:bg-primary/90 disabled:opacity-50"
        >
          Thêm vào giỏ
        </button>
        <button
          onClick={handleBuyNow}
          disabled={outOfStock}
          className="rounded-lg border border-primary px-3 py-2 text-sm font-medium text-primary transition hover:bg-primary/10 disabled:opacity-50"
        >
          Mua ngay
        </button>
      </div>
    </Link>
  )
}
