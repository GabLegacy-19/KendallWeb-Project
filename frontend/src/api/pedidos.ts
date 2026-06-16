import { ApiClient } from './client'
import type { Pedido, PedidoItem } from './types'

export interface CrearPedidoPayload {
  clienteId: number
  items: {
    productoId: number
    cantidad: number
    precio: number
  }[]
}

export class PedidosService {
  static async crearPedido(payload: CrearPedidoPayload): Promise<Pedido> {
    return ApiClient.post<Pedido>('/pedidos', payload)
  }

  static async getMisPedidos(): Promise<Pedido[]> {
    return ApiClient.get<Pedido[]>('/pedidos/mis-pedidos')
  }

  static async getPedidosEmpleado(): Promise<Pedido[]> {
    return ApiClient.get<Pedido[]>('/pedidos/empleado/mis-pedidos')
  }

  static async getPedidosDia(): Promise<Pedido[]> {
    return ApiClient.get<Pedido[]>('/pedidos/dia')
  }

  static async getPedidosPorEstado(estado: string): Promise<Pedido[]> {
    return ApiClient.get<Pedido[]>(`/pedidos/estado/${estado}`)
  }

  static async getPedidoPorId(id: number): Promise<Pedido> {
    return ApiClient.get<Pedido>(`/pedidos/${id}`)
  }

  static async getPedidosPorCliente(clienteId: number): Promise<Pedido[]> {
    return ApiClient.get<Pedido[]>(`/pedidos/cliente/${clienteId}`)
  }

  static async solicitarCancelacion(
    id: number,
    motivo: string,
    comentario: string,
  ): Promise<Pedido> {
    return ApiClient.post<Pedido>(`/pedidos/${id}/cancelacion`, {
      motivo,
      comentario,
    })
  }

  static async actualizarEstado(id: number, estado: string): Promise<Pedido> {
    return ApiClient.put<Pedido>(`/pedidos/${id}/estado`, { estado })
  }
}
