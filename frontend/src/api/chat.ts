import { ApiClient } from './client'
import type { ChatMessage, ChatThread } from './types'

export type ChatThreadResponse = {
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

export type ChatMessageResponse = {
  id: number
  pedidoId: number
  pedidoCodigo: string
  emisorId: number
  emisorEmail: string
  emisorNombre: string
  emisorRole: string
  receptorId?: number | null
  receptorEmail?: string | null
  receptorNombre?: string | null
  receptorRole?: string | null
  texto: string
  creadoEn: string
}

export type SendChatMessagePayload = {
  pedidoId: number
  receptorId?: number | null
  texto: string
}

export class ChatService {
  static async listarThreads(): Promise<ChatThreadResponse[]> {
    return ApiClient.get<ChatThreadResponse[]>('/chat/threads')
  }

  static async listarMensajes(pedidoId: number): Promise<ChatMessageResponse[]> {
    return ApiClient.get<ChatMessageResponse[]>(`/chat/pedidos/${pedidoId}/mensajes`)
  }

  static async enviarMensaje(payload: SendChatMessagePayload): Promise<ChatMessageResponse> {
    return ApiClient.post<ChatMessageResponse>('/chat/mensajes', payload)
  }

  static toChatMessage(message: ChatMessageResponse, role: 'user' | 'vendor' | 'assistant'): ChatMessage {
    return {
      id: `chat-${message.id}`,
      role,
      text: message.texto,
      timestamp: new Date(message.creadoEn).toLocaleString('es-PE', {
        dateStyle: 'short',
        timeStyle: 'short',
      }),
    }
  }

  static buildThreadFromResponse(thread: ChatThreadResponse): ChatThread {
    return {
      id: thread.pedidoId,
      pedidoId: thread.pedidoId,
      pedidoCodigo: thread.pedidoCodigo,
      pedidoEstado: thread.pedidoEstado,
      clienteId: thread.clienteId,
      clienteNombre: thread.clienteNombre,
      empleadoId: thread.empleadoId,
      empleadoNombre: thread.empleadoNombre,
      ultimoTexto: thread.ultimoTexto,
      actualizadoEn: thread.actualizadoEn,
    }
  }
}
