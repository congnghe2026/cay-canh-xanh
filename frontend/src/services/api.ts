// Dev: proxy /api -> GAS (tránh CORS). Prod: gọi GAS trực tiếp.
const API_BASE = import.meta.env.DEV ? '/api' : (import.meta.env.VITE_APP_GAS_URL || '')

export async function getProducts(): Promise<{ success: boolean; data?: import('../types').Product[]; error?: string }> {
  if (!API_BASE) return { success: false, error: 'Chưa cấu hình API' }
  try {
    const res = await fetch(`${API_BASE}?action=getProducts`)
    return res.json()
  } catch (e) {
    return { success: false, error: (e as Error).message }
  }
}

export async function getProductBySlug(slug: string): Promise<{ success: boolean; data?: import('../types').Product; error?: string }> {
  if (!API_BASE) return { success: false, error: 'Chưa cấu hình API' }
  try {
    const res = await fetch(`${API_BASE}?action=getProductBySlug&slug=${encodeURIComponent(slug)}`)
    return res.json()
  } catch (e) {
    return { success: false, error: (e as Error).message }
  }
}

export async function getOrderStatus(orderCode: number): Promise<{ success: boolean; data?: import('../types').OrderStatus; error?: string }> {
  if (!API_BASE) return { success: false, error: 'Chưa cấu hình API' }
  try {
    const res = await fetch(`${API_BASE}?action=getOrderStatus&orderCode=${orderCode}`)
    return res.json()
  } catch (e) {
    return { success: false, error: (e as Error).message }
  }
}

export async function createOrder(payload: import('../types').CreateOrderPayload): Promise<
  | { success: true; data: { checkoutUrl: string; orderCode: number } }
  | { success: false; error: 'PRICE_CHANGED'; data: { updatedItems: import('../types').PriceChangedData['updatedItems']; actualTotal: number } }
  | { success: false; error: string }
> {
  if (!API_BASE) return { success: false, error: 'Chưa cấu hình API' }
  try {
    // text/plain: tránh CORS preflight khi gọi trực tiếp (prod)
    const res = await fetch(API_BASE, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
      body: JSON.stringify(payload),
    })
    return res.json()
  } catch (e) {
    return { success: false, error: (e as Error).message }
  }
}
