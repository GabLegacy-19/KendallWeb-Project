export interface AuthResponse {
  token: string
  tokenType?: string
  usuario: Usuario
}

export interface Usuario {
  id: number
  nombres: string
  apellidos: string
  email: string
  rol: string
  rolId?: number
  estado: string
  dni?: string
  cedula?: string
  telefono?: string
  direccion?: string
  zonaId?: number
  zona?: string
  montoGastado?: number
  creadoEn?: string
  actualizadoEn?: string
}

export type CrearUsuarioPayload = Omit<Usuario, 'id'> & {
  password: string
}

export interface Producto {
  id: number
  nombre: string
  marca?: string
  descripcion: string
  presentacion?: string
  unidad?: string
  precio: number
  precioOriginal?: number
  descuentoPorcentaje?: number
  descuento?: number
  imagen?: string
  imagenUrl?: string
  categoriaId: number
  categoria?: Categoria | string
  stock: number
  stockMinimo?: number
  almacenId?: number
  zonaId?: number
  stockTotal?: number
  bajoStock?: boolean
  activo?: boolean
  estado?: string
  rating?: number
  cantidadResenas?: number
  createdAt?: string
  updatedAt?: string
}

export interface Categoria {
  id: number
  nombre: string
  descripcion?: string
}

export interface Zona {
  id: number
  nombre: string
  descripcion?: string
  activo?: boolean
}

export interface InventarioResponse {
  id: number
  productoId: number
  producto: string
  almacenId: number
  almacen: string
  zonaId: number
  zona: string
  stockActual: number
  stockMinimo: number
  bajoStock?: boolean
  actualizadoEn?: string
}

export interface Almacen {
  id: number
  nombre: string
  direccion?: string
  zonaId?: number
  zona?: string | { id?: number; nombre?: string; activo?: boolean; descripcion?: string }
  activo?: boolean
}

export interface Pedido {
  id: number
  codigo?: string
  clienteId: number
  cliente?: string
  empleadoId?: number
  empleado?: string
  zonaId?: number
  zona?: string
  direccionEntrega?: string
  estado: string
  total: number
  subtotal?: number
  costoEnvio?: number
  items: PedidoItem[]
  detalles?: PedidoDetalle[]
  fechaCreacion?: string
  creadoEn?: string
  actualizadoEn?: string
  fechaEntrega?: string
  motivo?: string
  comentario?: string
  seguimiento?: SeguimientoPedido[]
}

export interface PedidoItem {
  productoId: number
  cantidad: number
  precio?: number
  producto?: Producto | string
}

export interface PedidoDetalle {
  id: number
  productoId: number
  producto: string
  cantidad: number
  precioUnitario: number
  subtotal: number
}

export interface SeguimientoPedido {
  id: number
  titulo: string
  descripcion?: string
  estado: string
  completado: boolean
  creadoEn?: string
}

export interface CarritoItem {
  producto: Producto
  cantidad: number
}

export type ClientSection =
  | 'catalogo'
  | 'carrito'
  | 'pago'
  | 'recibo'
  | 'rastreo'
  | 'perfil'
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
  time?: string
}

export type PurchaseReceiptItem = {
  productId: string
  productName: string
  quantity: number
  lineTotal: number
}

export type PurchaseReceipt = {
  receiptId: string
  orderId: string
  customerName: string
  purchaseDate: string
  paymentMethod: 'tarjeta' | 'transferencia' | 'contraentrega'
  total: number
  items: PurchaseReceiptItem[]
}

export type AiRecommendation = {
  nombre: string
  marca: string
  descripcion: string
  precio: string
  razon: string
  asesoramiento: string
}

export type AiRecommendationResponse = {
  recomendaciones?: AiRecommendation[]
  resumen?: string
  rawText?: string
}

export type ChatMessage = {
  id: string
  role: 'user' | 'assistant' | 'vendor'
  text: string
  timestamp: string
  aiRecommendations?: AiRecommendation[]
  aiResumen?: string
}

export type AssignedEmployeeChat = {
  id: string
  employeeId: string
  employeeName: string
  employeeEmail: string
  employeeRole?: string
  pedidoId?: number
  pedidoCodigo?: string
  pedidoEstado?: string
  messages: ChatMessage[]
}

export type ChatThread = {
  id: number
  pedidoId: number
  pedidoCodigo: string
  pedidoEstado?: string
  clienteId: number
  clienteNombre: string
  empleadoId?: number | null
  empleadoNombre?: string | null
  ultimoTexto: string
  actualizadoEn: string
}
