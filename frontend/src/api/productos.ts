import { ApiClient } from './client'
import type { Categoria, Producto } from './types'

type BackendProducto = Omit<Producto, 'categoria'> & {
  categoria?: string | Categoria
  imagenUrl?: string
  descuentoPorcentaje?: number
  stockTotal?: number
}

function normalizeProducto(producto: BackendProducto): Producto {
  const categoriaNombre = typeof producto.categoria === 'string'
    ? producto.categoria
    : producto.categoria?.nombre

  return {
    ...producto,
    categoria: producto.categoriaId
      ? {
          id: producto.categoriaId,
          nombre: categoriaNombre || 'General',
        }
      : producto.categoria,
    imagen: producto.imagen || producto.imagenUrl,
    descuento: producto.descuento ?? producto.descuentoPorcentaje,
    stock: producto.stock ?? producto.stockTotal ?? 0,
    estado: producto.estado || (producto.activo === false ? 'INACTIVO' : 'ACTIVO'),
  }
}

export class ProductosService {
  static async getProductos(): Promise<Producto[]> {
    const productos = await ApiClient.get<BackendProducto[]>('/productos')
    return productos.map(normalizeProducto)
  }

  static async getProductoPorId(id: number): Promise<Producto> {
    const producto = await ApiClient.get<BackendProducto>(`/productos/${id}`)
    return normalizeProducto(producto)
  }

  static async buscarProductos(nombre: string): Promise<Producto[]> {
    const productos = await ApiClient.get<BackendProducto[]>(`/productos/buscar?nombre=${encodeURIComponent(nombre)}`)
    return productos.map(normalizeProducto)
  }

  static async getProductosPorCategoria(categoriaId: number): Promise<Producto[]> {
    const productos = await ApiClient.get<BackendProducto[]>(`/productos/categoria/${categoriaId}`)
    return productos.map(normalizeProducto)
  }

  static async getCategorias(): Promise<Categoria[]> {
    return ApiClient.get<Categoria[]>('/categorias')
  }

  static async subirImagen(imagen: File): Promise<string> {
    const formData = new FormData()
    formData.append('imagen', imagen)
    const result = await ApiClient.postForm<{ imagenUrl: string }>('/productos/imagen', formData)
    if (!result?.imagenUrl) {
      throw new Error('No se pudo obtener la URL de la imagen subida')
    }
    return result.imagenUrl
  }

  static async crearProducto(producto: Omit<Producto, 'id'>): Promise<Producto> {
    const created = await ApiClient.post<BackendProducto>('/productos', toBackendProductoPayload(producto))
    return normalizeProducto(created)
  }

  static async actualizarProducto(id: number, producto: Partial<Producto>): Promise<Producto> {
    const updated = await ApiClient.put<BackendProducto>(`/productos/${id}`, toBackendProductoPayload(producto))
    return normalizeProducto(updated)
  }

  static async eliminarProducto(id: number): Promise<void> {
    return ApiClient.delete(`/productos/${id}`)
  }
}

function toBackendProductoPayload(producto: Partial<Producto>) {
  return {
    categoriaId: producto.categoriaId,
    nombre: producto.nombre,
    marca: producto.marca,
    descripcion: producto.descripcion,
    presentacion: producto.presentacion,
    unidad: producto.unidad,
    precio: producto.precio,
    precioOriginal: producto.precioOriginal,
    descuentoPorcentaje: producto.descuentoPorcentaje ?? producto.descuento,
    imagenUrl: producto.imagenUrl ?? producto.imagen,
    stock: producto.stock,
    stockMinimo: producto.stockMinimo,
    almacenId: producto.almacenId,
    zonaId: producto.zonaId,
    activo: producto.activo ?? (producto.estado ? producto.estado === 'ACTIVO' : undefined),
  }
}
