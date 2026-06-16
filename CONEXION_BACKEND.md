# Conexión Frontend-Backend en proceso

## ✅ Cambios Realizados

### 1. **Servicios de API** (carpeta `src/api/`)
Se han creado 6 servicios principales:

- **`client.ts`** - Cliente HTTP centralizado
  - Maneja todas las peticiones fetch
  - Incluye automáticamente el token JWT
  - Gestiona errores HTTP

- **`auth.ts`** - Autenticación y registro
  - `login()` - Inicia sesión
  - `register()` - Registro de nuevos clientes
  - `solicitudEmpleado()` - Solicitud para trabajar como empleado
  - `logout()` - Cierra sesión
  - Almacena token en localStorage

- **`productos.ts`** - Gestión de productos
  - `getProductos()` - Obtiene todos los productos
  - `getProductoPorId()` - Obtiene un producto específico
  - `buscarProductos()` - Búsqueda por nombre
  - `getProductosPorCategoria()` - Filtra por categoría
  - `getCategorias()` - Obtiene todas las categorías

- **`usuarios.ts`** - Gestión de usuarios
  - `getPerfil()` - Obtiene el perfil del usuario autenticado
  - `getUsuarios()` - Lista todos los usuarios
  - `getUsuariosPorRol()` - Filtra por rol (CLIENTE, EMPLEADO, ADMIN)
  - `getUsuariosPorEstado()` - Filtra por estado

- **`pedidos.ts`** - Gestión de pedidos
  - `crearPedido()` - Crea un nuevo pedido
  - `getMisPedidos()` - Obtiene los pedidos del cliente
  - `getPedidosPorEstado()` - Filtra por estado del pedido
  - `solicitarCancelacion()` - Solicita cancelar un pedido

- **`types.ts`** - Tipos TypeScript compartidos
- **`index.ts`** - Exporta todos los servicios

### 2. **Componente Login** (`src/components/Login.tsx`)
✨ Cambios:
- ✅ Conectado a `AuthService.login()`
- ✅ Conectado a `AuthService.register()`
- ✅ Manejo de errores con mensajes al usuario
- ✅ Estados de carga (loading)
- ✅ Campos adicionales: cédula y teléfono
- ✅ Token guardado en localStorage
- ✅ Usuario guardado en localStorage
- ✅ Roles detectados automáticamente desde el backend

### 3. **Componente Cliente Principal** (`src/components/Cliente/Principal.tsx`)
✨ Cambios:
- ✅ Carga productos reales del backend
- ✅ Carga historial de pedidos del usuario
- ✅ Convertir datos del backend al formato frontend
- ✅ Crear pedidos reales (no simulados)
- ✅ Mostrar estado de carga
- ✅ Manejo de errores

### 4. **Admin Principal** (`src/components/Admin/Principal.tsx`)
✨ Cambios:
- ✅ Carga empleados, usuarios y productos del backend
- ✅ Dashboard muestra datos reales

### 5. **Admin Empleados** (`src/components/Admin/Empleados.tsx`)
✨ Cambios:
- ✅ Lista empleados desde el backend
- ✅ Eliminar empleados funcional
- ✅ Búsqueda en tiempo real
- ✅ Muestra estado de carga y errores

### 6. **Admin Usuarios** (`src/components/Admin/Usuarios.tsx`)
✨ Cambios:
- ✅ Importa desde servicios de API (en progreso)

## 🔧 Cómo Usar

### Autenticación
```typescript
import { AuthService } from '@/api'

// Login
await AuthService.login('usuario@ejemplo.com', 'contraseña')

// Obtener token
const token = AuthService.getToken()

// Obtener usuario autenticado
const usuario = AuthService.getUsuario()

// Logout
AuthService.logout()
```

### Productos
```typescript
import { ProductosService } from '@/api'

const productos = await ProductosService.getProductos()
const categorias = await ProductosService.getCategorias()
const producto = await ProductosService.getProductoPorId(1)
```

### Pedidos
```typescript
import { PedidosService } from '@/api'

const pedido = await PedidosService.crearPedido({
  clienteId: 1,
  items: [
    { productoId: 1, cantidad: 2, precio: 100 }
  ]
})

const misPedidos = await PedidosService.getMisPedidos()
```

## 🌐 Configuración del Backend

**URL Base**: `http://localhost:8080/api`

Asegúrate de que:
1. El backend esté corriendo en puerto 8080
2. El CORS esté configurado correctamente para permitir peticiones desde `http://localhost:5173` (o tu URL de desarrollo)
3. Los endpoints de la API coincidan con los documentados en `API.md`

## 📝 Notas Importantes

- ✅ **Mocks Removidos**: Se han eliminado las importaciones de datos mock en componentes clave
- ✅ **Token JWT**: Se maneja automáticamente en todas las peticiones
- ✅ **Errores**: Se muestran mensajes amigables al usuario
- ✅ **Estados**: Se muestran estados de carga mientras se obtienen datos
- ⚠️ **Todavía Pendiente**: Algunos componentes del Admin necesitan actualización completa (Usuarios, Solicitudes, Inventario_Global)

## 🚀 Próximos Pasos

1. Actualizar componentes restantes del Admin
2. Agregar validación de errores más robusta
3. Implementar interceptores para manejo global de errores
4. Agregar retry automático en caso de fallos de conexión
5. Implementar caché de datos

## 💡 Troubleshooting

### Error "Cannot reach backend"
- Verifica que el backend esté corriendo en `http://localhost:8080`
- Revisa la consola del navegador (DevTools > Network)
- Asegúrate que el CORS está configurado correctamente

### Error "Unauthorized (401)"
- El token ha expirado
- Vuelve a iniciar sesión
- Verifica que el token se guardó en localStorage

### Datos no actualizados
- Recarga la página (F5)
- Limpia el cache del navegador
- Abre DevTools en modo incógnito para testing
