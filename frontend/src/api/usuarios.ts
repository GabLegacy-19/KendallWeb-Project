import { ApiClient } from './client'
import type { Usuario, CrearUsuarioPayload } from './types'

export class UsuariosService {
  static async getUsuarios(): Promise<Usuario[]> {
    return ApiClient.get<Usuario[]>('/usuarios')
  }

  static async getUsuarioPorId(id: number): Promise<Usuario> {
    return ApiClient.get<Usuario>(`/usuarios/${id}`)
  }

  static async getPerfil(): Promise<Usuario> {
    return ApiClient.get<Usuario>('/usuarios/perfil')
  }

  static async getUsuariosPorRol(rolNombre: string): Promise<Usuario[]> {
    return ApiClient.get<Usuario[]>(`/usuarios/rol/${rolNombre}`)
  }

  static async getUsuariosPorEstado(estado: string): Promise<Usuario[]> {
    return ApiClient.get<Usuario[]>(`/usuarios/estado/${estado}`)
  }

  static async crearUsuario(usuario: CrearUsuarioPayload): Promise<Usuario> {
    return ApiClient.post<Usuario>('/usuarios', usuario)
  }

  static async actualizarUsuario(id: number, usuario: Partial<Usuario>): Promise<Usuario> {
    return ApiClient.put<Usuario>(`/usuarios/${id}`, usuario)
  }

  static async eliminarUsuario(id: number): Promise<void> {
    return ApiClient.delete(`/usuarios/${id}`)
  }
}
