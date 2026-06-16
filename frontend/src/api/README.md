/**
 * Configuración del Backend
 * 
 * El frontend ahora está conectado al backend a través de servicios de API.
 * 
 * Servicios disponibles:
 * - AuthService: Manejo de autenticación y registro
 * - ProductosService: Gestión de productos y categorías
 * - UsuariosService: Gestión de usuarios
 * - PedidosService: Gestión de pedidos
 * 
 * URL del Backend:
 * - Desarrollo: http://localhost:8080/api
 * 
 * Cómo usar:
 * 
 * 1. Autenticación:
 *    import { AuthService } from '@/api'
 *    await AuthService.login(email, password)
 *    AuthService.getToken()
 *    AuthService.getUsuario()
 *    AuthService.logout()
 * 
 * 2. Productos:
 *    import { ProductosService } from '@/api'
 *    const productos = await ProductosService.getProductos()
 *    const producto = await ProductosService.getProductoPorId(1)
 *    const categorias = await ProductosService.getCategorias()
 * 
 * 3. Usuarios:
 *    import { UsuariosService } from '@/api'
 *    const usuario = await UsuariosService.getPerfil()
 *    const usuarios = await UsuariosService.getUsuarios()
 * 
 * 4. Pedidos:
 *    import { PedidosService } from '@/api'
 *    const pedido = await PedidosService.crearPedido(payload)
 *    const misPedidos = await PedidosService.getMisPedidos()
 * 
 * Autenticación automática:
 * - El token se guarda en localStorage después de login
 * - Se incluye automáticamente en todas las peticiones protegidas
 * - Se limpia al hacer logout
 */

export const API_CONFIG = {
  BASE_URL: 'http://localhost:8080/api',
  TIMEOUT: 10000,
}

export default API_CONFIG
