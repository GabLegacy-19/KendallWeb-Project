import { ApiClient } from './client'
import type { InventarioResponse } from './types'

export class InventariosService {
  static async getInventarios(): Promise<InventarioResponse[]> {
    return ApiClient.get<InventarioResponse[]>('/inventarios')
  }

  static async reposicionar(inventarioId: number, cantidad: number, motivo?: string, referencia?: string) {
    return ApiClient.post<InventarioResponse>(`/inventarios/${inventarioId}/reposicionar`, {
      cantidad,
      motivo: motivo || 'Reposición desde panel admin',
      referencia: referencia || '',
    })
  }
}
