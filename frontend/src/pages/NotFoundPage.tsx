import { Link } from 'react-router-dom'

export function NotFoundPage() {
  return (
    <div className="mx-auto max-w-md px-4 py-12 text-center">
      <h1 className="text-6xl font-bold text-surface-border">404</h1>
      <p className="mt-4 text-text-muted">Trang không tồn tại</p>
      <Link
        to="/"
        className="mt-6 inline-block rounded-lg bg-primary px-6 py-2 font-medium text-bg-dark hover:bg-primary/90"
      >
        Về trang chủ
      </Link>
    </div>
  )
}
