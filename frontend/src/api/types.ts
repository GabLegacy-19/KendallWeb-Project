export interface AuthResponse {
  token: string
  usuario: Usuario
}

export interface Usuario {
  id: number
  nombres: string
  apellidos: string
  email: string
  rol: string
  estado: string
  cedula?: string
  telefono?: string
  direccion?: string
  zonaId?: number
  montoGastado?: number
}

export interface Producto {
  id: number
  nombre: string
  descripcion: string
  precio: number
  precioOriginal?: number
  descuento?: number
  imagen?: string
  categoriaId: number
  categoria?: Categoria
  stock: number
  estado: string
  createdAt?: string
  updatedAt?: string
}

export interface Categoria {
  id: number
  nombre: string
  descripcion?: string
}

export interface Pedido {
  id: number
  clienteId: number
  estado: string
  total: number
  items: PedidoItem[]
  fechaCreacion: string
  fechaEntrega?: string
  motivo?: string
  comentario?: string
}

export interface PedidoItem {
  productoId: number
  cantidad: number
  precio: number
  producto?: Producto
}

export interface CarritoItem {
  producto: Producto
  cantidad: number
}
