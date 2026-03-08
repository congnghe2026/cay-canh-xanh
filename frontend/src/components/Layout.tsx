import { Outlet, useSearchParams } from 'react-router-dom'
import { Header } from './Header'
import { Footer } from './Footer'

export function Layout() {
  const [searchParams, setSearchParams] = useSearchParams()
  const search = searchParams.get('q') || ''

  const onSearchChange = (q: string) => {
    if (q) setSearchParams({ q })
    else setSearchParams({})
  }

  return (
    <div className="flex min-h-screen flex-col bg-page-bg text-text-primary">
      <Header searchQuery={search} onSearchChange={onSearchChange} />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}
