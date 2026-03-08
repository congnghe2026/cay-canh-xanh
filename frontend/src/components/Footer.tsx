import { Link } from 'react-router-dom'

export function Footer() {
  return (
    <footer className="border-t border-surface-border bg-surface-muted">
      <div className="mx-auto max-w-6xl px-4 py-8">
        <div className="flex flex-col gap-6 md:flex-row md:justify-between">
          <div>
            <Link to="/" className="text-lg font-bold text-primary">
              Cây Cảnh Xanh
            </Link>
            <p className="mt-2 text-sm text-text-muted">
              Shop cây cảnh uy tín – Cây cảnh trong nhà, sen đá, bonsai, cây phong thủy.
            </p>
          </div>
          <div className="flex flex-col gap-2">
            <span className="font-medium text-text-primary">Liên kết</span>
            <Link to="/" className="text-sm text-text-muted hover:text-primary">
              Trang chủ
            </Link>
            <Link to="/cart" className="text-sm text-text-muted hover:text-primary">
              Giỏ hàng
            </Link>
          </div>
        </div>
        <div className="mt-6 border-t border-surface-border pt-6 text-center text-sm text-text-muted">
          © {new Date().getFullYear()} Cây Cảnh Xanh. All rights reserved.
        </div>
      </div>
    </footer>
  )
}
