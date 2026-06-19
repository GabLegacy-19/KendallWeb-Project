import { ApiClient } from './client'
import type { Categoria, Producto } from './types'

export interface Role {
  id: number
  nombre: string
  descripcion?: string
}

export interface Zona {
  id: number
  nombre: string
  descripcion?: string
}

export class AdministracionService {
  static async getRoles(): Promise<Role[]> {
    return ApiClient.get<Role[]>('/roles')
  }

  static async getZonas(): Promise<Zona[]> {
    return ApiClient.get<Zona[]>('/zonas')
  }
}
