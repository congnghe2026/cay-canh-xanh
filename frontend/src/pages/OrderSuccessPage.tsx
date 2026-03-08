import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { getOrderStatus } from '../services/api'
import { useCart } from '../contexts/CartContext'

export function OrderSuccessPage() {
  const [searchParams] = useSearchParams()
  const orderCode = parseInt(searchParams.get('orderCode') || '0', 10)
  const { clearCart } = useCart()
  const [status, setStatus] = useState<'PENDING' | 'PAID' | 'NOT_FOUND' | null>(null)
  const [totalAmount, setTotalAmount] = useState(0)
  const pollCountRef = useRef(0)

  useEffect(() => {
    if (!orderCode || orderCode <= 0) {
      setStatus('NOT_FOUND')
      return
    }
    const check = async () => {
      const res = await getOrderStatus(orderCode)
      if (!res.success) {
        setStatus('NOT_FOUND')
        return
      }
      if (res.data) {
        setTotalAmount(res.data.totalAmount)
        if (res.data.status === 'PAID') {
          setStatus('PAID')
          clearCart()
          return
        }
        setStatus('PENDING')
      }
    }
    check()
  }, [orderCode])

  useEffect(() => {
    if (status !== 'PENDING') return
    const id = setInterval(async () => {
      pollCountRef.current += 1
      if (pollCountRef.current >= 24) return // 24 * 5s = 2 min
      const res = await getOrderStatus(orderCode)
      if (res.success && res.data?.status === 'PAID') {
        setStatus('PAID')
        clearCart()
      }
    }, 5000)
    return () => clearInterval(id)
  }, [status, orderCode, clearCart])

  if (status === null) {
    return (
      <div className="mx-auto max-w-md px-4 py-12 text-center">
        <div className="animate-pulse">
          <div className="mx-auto h-12 w-12 rounded-full bg-surface-muted" />
          <div className="mt-4 h-4 w-2/3 rounded-md bg-surface-muted" />
        </div>
      </div>
    )
  }

  if (status === 'NOT_FOUND') {
    return (
      <div className="mx-auto max-w-md px-4 py-12 text-center">
        <p className="text-text-muted">Không tìm thấy đơn hàng. Vui lòng liên hệ shop.</p>
        <Link to="/" className="mt-4 inline-block text-primary hover:underline">
          Về trang chủ
        </Link>
      </div>
    )
  }

  if (status === 'PENDING') {
    return (
      <div className="mx-auto max-w-md px-4 py-12 text-center">
        <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        <h1 className="mt-4 text-xl font-bold text-text-primary">Đang xác nhận...</h1>
        <p className="mt-2 text-text-muted">
          Đơn hàng #{orderCode} đang chờ xác nhận thanh toán.
        </p>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-md px-4 py-12 text-center">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary text-3xl text-bg-dark">
        ✓
      </div>
      <h1 className="mt-4 text-2xl font-bold text-text-primary">Thanh toán thành công!</h1>
      <p className="mt-2 text-text-muted">
        Đơn hàng #{orderCode} đã được thanh toán.
      </p>
      <p className="mt-1 font-medium text-primary">
        {new Intl.NumberFormat('vi-VN').format(totalAmount)} ₫
      </p>
      <Link
        to="/"
        className="mt-6 inline-block rounded-lg bg-primary px-6 py-2 font-medium text-bg-dark hover:bg-primary/90"
      >
        Tiếp tục mua sắm
      </Link>
    </div>
  )
}
