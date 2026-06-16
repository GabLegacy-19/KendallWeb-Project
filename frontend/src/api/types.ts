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

export interface Pedido {
  id: number
  codigo?: string
  clienteId: number
  cliente?: string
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

export interface CarritoItem {
  producto: Producto
  cantidad: number
}
