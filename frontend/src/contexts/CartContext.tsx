import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import type { CartItem, Product } from '../types'

const CART_KEY = 'cart_caycanh'

const CartContext = createContext<{
  items: CartItem[]
  addItem: (p: Product, qty?: number) => void
  updateQty: (id: number, delta: number) => void
  removeItem: (id: number) => void
  clearCart: () => void
  syncFromStorage: () => void
  getTotal: () => number
  applyPriceUpdate: (updates: { id: number; price: number }[]) => void
} | null>(null)

function loadCart(): CartItem[] {
  try {
    const s = localStorage.getItem(CART_KEY)
    return s ? JSON.parse(s) : []
  } catch {
    return []
  }
}

function saveCart(items: CartItem[]) {
  localStorage.setItem(CART_KEY, JSON.stringify(items))
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(loadCart)

  const syncFromStorage = useCallback(() => {
    setItems(loadCart())
  }, [])

  useEffect(() => {
    const onFocus = () => syncFromStorage()
    window.addEventListener('focus', onFocus)
    return () => window.removeEventListener('focus', onFocus)
  }, [syncFromStorage])

  useEffect(() => {
    saveCart(items)
  }, [items])

  const addItem = useCallback((p: Product, qty = 1) => {
    setItems((prev) => {
      const i = prev.findIndex((x) => x.id === p.id)
      const arr = [...prev]
      if (i >= 0) {
        arr[i] = { ...arr[i], quantity: arr[i].quantity + qty }
      } else {
        arr.push({
          id: p.id,
          name: p.name,
          slug: p.slug,
          thumbnail: p.thumbnail,
          price: p.price,
          salePrice: p.salePrice,
          saleEndDate: p.saleEndDate,
          quantity: qty,
        })
      }
      return arr
    })
  }, [])

  const updateQty = useCallback((id: number, delta: number) => {
    setItems((prev) => {
      const i = prev.findIndex((x) => x.id === id)
      if (i < 0) return prev
      const arr = [...prev]
      const n = arr[i].quantity + delta
      if (n <= 0) arr.splice(i, 1)
      else arr[i] = { ...arr[i], quantity: n }
      return arr
    })
  }, [])

  const removeItem = useCallback((id: number) => {
    setItems((prev) => prev.filter((x) => x.id !== id))
  }, [])

  const clearCart = useCallback(() => setItems([]), [])

  const applyPriceUpdate = useCallback((updates: { id: number; price: number }[]) => {
    const map = new Map(updates.map((u) => [u.id, u.price]))
    setItems((prev) =>
      prev.map((it) => {
        const p = map.get(it.id)
        if (p === undefined) return it
        return { ...it, price: p, salePrice: 0, saleEndDate: '' }
      })
    )
  }, [])

  const getTotal = useCallback(() => {
    const now = new Date()
    return items.reduce((sum, it) => {
      let price = it.price
      if (it.salePrice > 0 && it.saleEndDate && new Date(it.saleEndDate) > now) price = it.salePrice
      return sum + price * it.quantity
    }, 0)
  }, [items])

  return (
    <CartContext.Provider
      value={{ items, addItem, updateQty, removeItem, clearCart, syncFromStorage, getTotal, applyPriceUpdate }}
    >
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used within CartProvider')
  return ctx
}
