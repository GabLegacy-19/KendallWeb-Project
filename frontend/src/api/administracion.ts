import { ApiClient } from './client'
import type { Almacen } from './types'

export interface Role {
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

export interface GuardarZonaPayload {
  nombre?: string
  descripcion?: string
  activo?: boolean
}

export interface GuardarAlmacenPayload {
  zonaId?: number
  nombre?: string
  direccion?: string
  activo?: boolean
}

export class AdministracionService {
  static async getRoles(): Promise<Role[]> {
    return ApiClient.get<Role[]>('/roles')
  }

  static async getZonas(): Promise<Zona[]> {
    return ApiClient.get<Zona[]>('/zonas')
  }

  static async getAlmacenes(): Promise<Almacen[]> {
    return ApiClient.get<Almacen[]>('/almacenes')
  }

  static async crearZona(payload: { nombre: string; descripcion?: string; activo?: boolean }): Promise<Zona> {
    return ApiClient.post<Zona>('/zonas', payload)
  }

  static async actualizarZona(id: number, payload: GuardarZonaPayload): Promise<Zona> {
    return ApiClient.put<Zona>(`/zonas/${id}`, payload)
  }

  static async crearAlmacen(payload: { zonaId: number; nombre: string; direccion?: string; activo?: boolean }): Promise<Almacen> {
    return ApiClient.post<Almacen>('/almacenes', payload)
  }

  static async actualizarAlmacen(id: number, payload: GuardarAlmacenPayload): Promise<Almacen> {
    return ApiClient.put<Almacen>(`/almacenes/${id}`, payload)
  }
}
