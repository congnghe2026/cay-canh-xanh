export interface Product {
  id: number
  name: string
  slug: string
  category: string
  tags: string[]
  price: number
  salePrice: number
  saleEndDate: string
  images: string[]
  thumbnail: string
  description: string
  specs: [string, string][]
  features: [string, string][]
  stock: number
  sku: string
  isFeatured: boolean
}

export interface CartItem {
  id: number
  name: string
  slug: string
  thumbnail: string
  price: number
  salePrice: number
  saleEndDate: string
  quantity: number
}

export interface OrderForm {
  customerName: string
  phone: string
  email: string
  address: string
  website?: string // honeypot
}

export interface CreateOrderPayload extends OrderForm {
  action: 'createOrder'
  items: { id: number; quantity: number }[]
  expectedTotal: number
}

export interface OrderStatus {
  orderCode: number
  status: 'PENDING' | 'PAID'
  totalAmount: number
}

export interface PriceChangedData {
  updatedItems: { id: number; name: string; quantity: number; price: number; lineTotal: number }[]
  actualTotal: number
}

export const CATEGORIES = [
  'Tất cả',
  'Hàng mới',
  'Bán chạy',
  'Giảm giá',
  'Cây trong nhà',
  'Cây ngoài trời',
  'Sen đá',
  'Cây văn phòng',
  'Cây bonsai',
  'Cây phong thủy',
] as const

export type SortOption = 'price-asc' | 'price-desc' | 'newest'
