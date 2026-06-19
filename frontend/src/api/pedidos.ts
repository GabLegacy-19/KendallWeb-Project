import { ApiClient } from './client'
import type { Pedido } from './types'

export interface CrearPedidoPayload {
  clienteId?: number
  direccionEntrega: string
  zonaId: number
  items: {
    productoId: number
    cantidad: number
    precio?: number
  }[]
}

function normalizePedido(pedido: Pedido): Pedido {
  return {
    ...pedido,
    fechaCreacion: pedido.fechaCreacion || pedido.creadoEn,
    items: pedido.items || pedido.detalles?.map((detalle) => ({
      productoId: detalle.productoId,
      cantidad: detalle.cantidad,
      precio: detalle.precioUnitario,
      producto: detalle.producto,
    })) || [],
  }
}

export class PedidosService {
  static async crearPedido(payload: CrearPedidoPayload): Promise<Pedido> {
    const pedido = await ApiClient.post<Pedido>('/pedidos', {
      direccionEntrega: payload.direccionEntrega,
      zonaId: payload.zonaId,
      items: payload.items.map((item) => ({
        productoId: item.productoId,
        cantidad: item.cantidad,
      })),
    })
    return normalizePedido(pedido)
  }

  static async getMisPedidos(): Promise<Pedido[]> {
    const pedidos = await ApiClient.get<Pedido[]>('/pedidos/mis-pedidos')
    return pedidos.map(normalizePedido)
  }

  static async getPedidosEmpleado(): Promise<Pedido[]> {
    const pedidos = await ApiClient.get<Pedido[]>('/pedidos/empleado/mis-pedidos')
    return pedidos.map(normalizePedido)
  }

  static async getPedidosDia(): Promise<Pedido[]> {
    const pedidos = await ApiClient.get<Pedido[]>('/pedidos/dia')
    return pedidos.map(normalizePedido)
  }

  static async getPedidosPorEstado(estado: string): Promise<Pedido[]> {
    const pedidos = await ApiClient.get<Pedido[]>(`/pedidos/estado/${estado}`)
    return pedidos.map(normalizePedido)
  }

  static async getPedidoPorId(id: number): Promise<Pedido> {
    const pedido = await ApiClient.get<Pedido>(`/pedidos/${id}`)
    return normalizePedido(pedido)
  }

  static async getPedidosPorCliente(clienteId: number): Promise<Pedido[]> {
    const pedidos = await ApiClient.get<Pedido[]>(`/pedidos/cliente/${clienteId}`)
    return pedidos.map(normalizePedido)
  }

  static async solicitarCancelacion(
    id: number,
    motivo: string,
    comentario: string,
  ): Promise<Pedido> {
    const pedido = await ApiClient.post<Pedido>(`/pedidos/${id}/cancelacion`, {
      motivo,
      comentario,
    })
    return normalizePedido(pedido)
  }

  static async actualizarEstado(id: number, estado: string, descripcion?: string): Promise<Pedido> {
    const pedido = await ApiClient.put<Pedido>(`/pedidos/${id}/estado`, { estado, descripcion })
    return normalizePedido(pedido)
  }
}
