import { ApiClient } from './client'
import type { Categoria, Producto } from './types'

export class ProductosService {
  static async getProductos(): Promise<Producto[]> {
    return ApiClient.get<Producto[]>('/productos')
  }

  static async getProductoPorId(id: number): Promise<Producto> {
    return ApiClient.get<Producto>(`/productos/${id}`)
  }

  static async buscarProductos(nombre: string): Promise<Producto[]> {
    return ApiClient.get<Producto[]>(`/productos/buscar?nombre=${encodeURIComponent(nombre)}`)
  }

  static async getProductosPorCategoria(categoriaId: number): Promise<Producto[]> {
    return ApiClient.get<Producto[]>(`/productos/categoria/${categoriaId}`)
  }

  static async getCategorias(): Promise<Categoria[]> {
    return ApiClient.get<Categoria[]>('/categorias')
  }

  static async crearProducto(producto: Omit<Producto, 'id'>): Promise<Producto> {
    return ApiClient.post<Producto>('/productos', producto)
  }

  static async actualizarProducto(id: number, producto: Partial<Producto>): Promise<Producto> {
    return ApiClient.put<Producto>(`/productos/${id}`, producto)
  }

  static async eliminarProducto(id: number): Promise<void> {
    return ApiClient.delete(`/productos/${id}`)
  }
}
