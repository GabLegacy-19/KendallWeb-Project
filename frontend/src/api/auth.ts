import { ApiClient } from './client'
import type { AuthResponse, Usuario } from './types'

export class AuthService {
  static async login(email: string, password: string): Promise<AuthResponse> {
    const response = await ApiClient.post<AuthResponse>('/auth/login', {
      email,
      password,
    })
    if (response.token) {
      localStorage.setItem('token', response.token)
      localStorage.setItem('usuario', JSON.stringify(response.usuario))
    }
    return response
  }

  static async register(
    nombres: string,
    apellidos: string,
    email: string,
    password: string,
    dni: string,
    telefono: string,
    direccion: string,
    zonaId: number,
  ): Promise<AuthResponse> {
    const response = await ApiClient.post<AuthResponse>('/auth/register', {
      nombres,
      apellidos,
      email,
      password,
      dni,
      telefono,
      direccion,
      zonaId,
    })
    if (response.token) {
      localStorage.setItem('token', response.token)
      localStorage.setItem('usuario', JSON.stringify(response.usuario))
    }
    return response
  }

  static async solicitudEmpleado(
    nombres: string,
    apellidos: string,
    email: string,
    password: string,
    dni: string,
    telefono: string,
    direccion: string,
    zonaId: number,
  ): Promise<AuthResponse> {
    return ApiClient.post<AuthResponse>('/auth/solicitud-empleado', {
      nombres,
      apellidos,
      email,
      password,
      dni,
      telefono,
      direccion,
      zonaId,
    })
  }

  static logout(): void {
    localStorage.removeItem('token')
    localStorage.removeItem('usuario')
  }

  static getToken(): string | null {
    return localStorage.getItem('token')
  }

  static getUsuario(): Usuario | null {
    const usuario = localStorage.getItem('usuario')
    return usuario ? JSON.parse(usuario) : null
  }

  static isAuthenticated(): boolean {
    return !!this.getToken()
  }
}
