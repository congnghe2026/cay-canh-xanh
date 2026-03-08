import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useCart } from '../contexts/CartContext'
import { createOrder } from '../services/api'
import type { CartItem, CreateOrderPayload } from '../types'
import toast from 'react-hot-toast'

function formatPrice(n: number) {
  return new Intl.NumberFormat('vi-VN').format(n) + ' ₫'
}

function getItemPrice(it: CartItem) {
  const now = new Date()
  if (it.salePrice > 0 && it.saleEndDate && new Date(it.saleEndDate) > now) return it.salePrice
  return it.price
}

export function CartPage() {
  const { items, updateQty, removeItem, getTotal, applyPriceUpdate } = useCart()
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    customerName: '',
    phone: '',
    email: '',
    address: '',
    website: '', // honeypot
  })

  const total = getTotal()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (items.length === 0) {
      toast.error('Giỏ hàng trống')
      return
    }
    if (form.website) {
      toast.error('Có lỗi xảy ra')
      return
    }
    setLoading(true)
    const payload: CreateOrderPayload = {
      action: 'createOrder',
      customerName: form.customerName.trim(),
      phone: form.phone.replace(/\s/g, ''),
      email: form.email.trim(),
      address: form.address.trim(),
      website: form.website || undefined,
      items: items.map((it) => ({ id: it.id, quantity: it.quantity })),
      expectedTotal: total,
    }
    const res = await createOrder(payload)
    setLoading(false)

    if (res.success && 'data' in res && res.data && 'checkoutUrl' in res.data) {
      window.location.href = res.data.checkoutUrl
      return
    }
    if (!res.success && 'error' in res && res.error === 'PRICE_CHANGED' && 'data' in res && res.data) {
      toast.error('Giá một số sản phẩm đã thay đổi. Vui lòng kiểm tra giỏ hàng và thanh toán lại.')
      applyPriceUpdate(res.data.updatedItems.map((u: { id: number; price: number }) => ({ id: u.id, price: u.price })))
      return
    }
    toast.error(!res.success && 'error' in res ? res.error : 'Có lỗi xảy ra')
  }

  if (items.length === 0 && !loading) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12 text-center">
        <p className="text-text-muted">Giỏ hàng trống</p>
        <Link
          to="/"
          className="mt-4 inline-block rounded-lg bg-primary px-4 py-2 font-medium text-bg-dark hover:bg-primary/90"
        >
          Về trang chủ
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="text-2xl font-bold text-text-primary">Giỏ hàng</h1>

      <div className="mt-6 grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="space-y-4">
            {items.map((it) => (
              <div
                key={it.id}
                className="flex gap-4 rounded-xl border border-surface-border bg-surface-bg p-4"
              >
                <img
                  src={it.thumbnail}
                  alt={it.name}
                  className="h-24 w-24 flex-shrink-0 rounded-lg object-cover"
                />
                <div className="flex-1">
                  <Link
                    to={`/product/${it.slug}`}
                    className="font-medium text-text-primary hover:text-primary"
                  >
                    {it.name}
                  </Link>
                  <p className="mt-1 text-primary">{formatPrice(getItemPrice(it))}</p>
                  <div className="mt-2 flex items-center gap-2">
                    <button
                      onClick={() => updateQty(it.id, -1)}
                      className="rounded-md border border-input-border px-2 py-1 hover:bg-surface-muted"
                    >
                      -
                    </button>
                    <span className="w-8 text-center">{it.quantity}</span>
                    <button
                      onClick={() => updateQty(it.id, 1)}
                      className="rounded-md border border-input-border px-2 py-1 hover:bg-surface-muted"
                    >
                      +
                    </button>
                    <button
                      onClick={() => removeItem(it.id)}
                      className="ml-2 text-sm text-red-600 hover:underline dark:text-red-400"
                    >
                      Xóa
                    </button>
                  </div>
                </div>
                <p className="font-medium">
                  {formatPrice(getItemPrice(it) * it.quantity)}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div>
          <form
            onSubmit={handleSubmit}
            className="rounded-xl border border-surface-border bg-surface-bg p-4"
          >
            <h2 className="font-medium text-text-primary">Thông tin giao hàng</h2>
            <input
              type="text"
              name="website"
              value={form.website}
              onChange={(e) => setForm((f) => ({ ...f, website: e.target.value }))}
              className="hidden"
              tabIndex={-1}
              autoComplete="off"
            />
            <input
              type="text"
              placeholder="Họ tên *"
              required
              value={form.customerName}
              onChange={(e) => setForm((f) => ({ ...f, customerName: e.target.value }))}
              className="mt-3 w-full rounded-lg border border-input-border bg-input-bg px-3 py-2 text-input-text placeholder:text-input-text/70"
            />
            <input
              type="tel"
              placeholder="Số điện thoại *"
              required
              value={form.phone}
              onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
              className="mt-2 w-full rounded-lg border border-input-border bg-input-bg px-3 py-2 text-input-text placeholder:text-input-text/70"
            />
            <input
              type="email"
              placeholder="Email *"
              required
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              className="mt-2 w-full rounded-lg border border-input-border bg-input-bg px-3 py-2 text-input-text placeholder:text-input-text/70"
            />
            <textarea
              placeholder="Địa chỉ *"
              required
              rows={3}
              value={form.address}
              onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))}
              className="mt-2 w-full rounded-lg border border-input-border bg-input-bg px-3 py-2 text-input-text placeholder:text-input-text/70"
            />
            <p className="mt-4 text-xl font-bold text-primary">{formatPrice(total)}</p>
            <button
              type="submit"
              disabled={loading}
              className="mt-4 w-full rounded-lg bg-primary py-3 font-medium text-bg-dark hover:bg-primary/90 disabled:opacity-50"
            >
              {loading ? 'Đang xử lý...' : 'Thanh toán'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
