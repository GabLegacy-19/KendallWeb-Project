export type ClientSection =
  | 'catalogo'
  | 'carrito'
  | 'pago'
  | 'rastreo'
  | 'perfil'
  | 'mis-productos'
  | 'historial'
  | 'chat-vendedor'
  | 'chat-ia'

export type Product = {
  id: string
  name: string
  brand: string
  category: string
  price: number
  originalPrice?: number
  discount?: number
  rating: number
  reviewCount: number
  image: string
  crops: string[]
  inStock: boolean
  lowStock: boolean
  unit: string
}

export type CartItem = {
  product: Product
  quantity: number
}

export type OrderHistoryItem = {
  id: string
  date: string
  status: 'Pendiente' | 'En camino' | 'Entregado'
  total: number
  vendor: string
}

export type TrackingStep = {
  title: string
  description: string
  done: boolean
}

export type ChatMessage = {
  id: string
  role: 'user' | 'assistant' | 'vendor'
  text: string
  timestamp: string
}
