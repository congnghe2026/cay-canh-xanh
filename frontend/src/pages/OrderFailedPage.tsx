import { Link, useSearchParams } from 'react-router-dom'

export function OrderFailedPage() {
  const [searchParams] = useSearchParams()
  const orderCode = searchParams.get('orderCode') || ''

  return (
    <div className="mx-auto max-w-md px-4 py-12 text-center">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-100 text-3xl text-red-600 dark:bg-red-900/30 dark:text-red-400">
        ✕
      </div>
      <h1 className="mt-4 text-2xl font-bold text-text-primary">Thanh toán không thành công</h1>
      <p className="mt-2 text-text-muted">
        Đơn hàng {orderCode ? `#${orderCode}` : ''} chưa được thanh toán.
      </p>
      <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
        <Link
          to="/cart"
          className="rounded-lg bg-primary px-6 py-2 font-medium text-bg-dark hover:bg-primary/90"
        >
          Quay lại giỏ hàng
        </Link>
        <Link
          to="/"
          className="rounded-lg border border-input-border px-6 py-2 font-medium hover:bg-surface-muted"
        >
          Về trang chủ
        </Link>
      </div>
    </div>
  )
}
