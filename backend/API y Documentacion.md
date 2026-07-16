# API Documentation — Kendall Backend

> Documentación de la API actual del backend de Kendall.
> Incluye rutas disponibles, parámetros, payloads y ejemplos para el frontend.

---

## Contexto del proyecto

Sistema general: El sistema permite a los clientes registrarse, iniciar sesión, ver productos, realizar pedidos y pagos. Los empleados pueden gestionar pedidos asignados y comunicarse con clientes mediante chat en tiempo real. Los administradores pueden gestionar usuarios, roles, inventario y estadísticas. El cliente usuario tiene acceso a la IA para obtener recomendaciones de productos según sus necesidades. El sistema está diseñado para ser escalable y seguro, utilizando autenticación JWT y roles de usuario para controlar el acceso a las rutas protegidas.

Rol cliente: Puede registrarse, iniciar sesión, ver productos, realizar pedidos y pagos. El cliente debe poder ver el rastro de su pedido comprado y su historial de pedidos, así como comunicarse con el empleado asignado a su pedido mediante chat en tiempo real cuando el cliente lo necesite, el chat cliente-empleado solo se activa cuando hace una compra y el sistema le asigna un empleado de su respectiva zona para la entrega.

Rol empleado: Puede gestionar pedidos asignados y comunicarse con clientes mediante chat en tiempo real, el empleado tiene acceso a las rutas protegidas relacionadas con la gestión de pedidos.

Rol admin: Puede gestionar usuarios, roles, inventario y estadísticas, el admin tiene acceso completo a todas las rutas protegidas y sin límites.

## Base URL

En desarrollo local:

```
http://localhost:8080
```

## Headers generales

| Header | Valor | ¿Obligatorio? |
|--------|-------|:------------:|
| `Content-Type` | `application/json` | Sí (salvo endpoints de multipart/form-data) |
| `Accept` | `application/json` | No |
| `Authorization` | `Bearer <token>` | Sí para rutas protegidas |

> El backend usa autenticación JWT para rutas protegidas. Si el usuario no está autenticado, el servidor devuelve `401`.

---

## Endpoints

### 1. Autenticación

#### 1.1 Registro de usuario

```
POST /api/auth/register
```

Body (JSON):

```json
{
  "nombres": "Juan",
  "apellidos": "Pérez",
  "email": "juan@example.com",
  "password": "secret123",
  "dni": "12345678",
  "telefono": "987654321",
  "direccion": "Av. Principal 123",
  "zonaId": 1
}
```

Response `201`:

```json
{
  "token": "<jwt>",
  "tokenType": "Bearer",
  "usuario": {
    "id": 1,
    "nombres": "Juan",
    "apellidos": "Pérez",
    "email": "juan@example.com",
    "dni": "12345678",
    "telefono": "987654321",
    "direccion": "Av. Principal 123",
    "estado": "ACTIVO",
    "rolId": 2,
    "rol": "CLIENTE",
    "zonaId": 1,
    "zona": "Lima",
    "creadoEn": "2026-06-15T12:00:00Z",
    "actualizadoEn": "2026-06-15T12:00:00Z"
  }
}
```

Errores comunes:

- `400 Bad Request` si faltan campos requeridos o datos inválidos.

---

#### 1.2 Solicitud de empleado

```
POST /api/auth/solicitud-empleado
```

Body (JSON):

```json
{
  "nombres": "María",
  "apellidos": "García",
  "email": "maria@example.com",
  "password": "secret123",
  "dni": "87654321",
  "telefono": "987654321",
  "direccion": "Jr. Secundaria 456",
  "zonaId": 2
}
```

Response `201`: igual estructura que el registro de usuario.

---

#### 1.3 Login

```
POST /api/auth/login
```

Body (JSON):

```json
{
  "email": "juan@example.com",
  "password": "secret123"
}
```

Response `200`:

```json
{
  "token": "<jwt>",
  "tokenType": "Bearer",
  "usuario": {
    "id": 1,
    "nombres": "Juan",
    "apellidos": "Pérez",
    "email": "juan@example.com",
    "dni": "12345678",
    "telefono": "987654321",
    "direccion": "Av. Principal 123",
    "estado": "ACTIVO",
    "rolId": 2,
    "rol": "CLIENTE",
    "zonaId": 1,
    "zona": "Lima",
    "creadoEn": "2026-06-15T12:00:00Z",
    "actualizadoEn": "2026-06-15T12:00:00Z"
  }
}
```

---

### 2. Usuarios

> Rutas protegidas que requieren `Authorization: Bearer <token>`.

#### 2.1 Listar usuarios

```
GET /api/usuarios
```

Response `200`:

```json
[
  {
    "id": 1,
    "nombres": "Juan",
    "apellidos": "Pérez",
    "email": "juan@example.com",
    "dni": "12345678",
    "telefono": "987654321",
    "direccion": "Av. Principal 123",
    "estado": "ACTIVO",
    "rolId": 2,
    "rol": "CLIENTE",
    "zonaId": 1,
    "zona": "Lima",
    "creadoEn": "2026-06-15T12:00:00Z",
    "actualizadoEn": "2026-06-15T12:00:00Z"
  }
]
```

---

#### 2.2 Obtener perfil del usuario autenticado

```
GET /api/usuarios/perfil
```

Response `200`:

```json
{
  "id": 1,
  "nombres": "Juan",
  "apellidos": "Pérez",
  "email": "juan@example.com",
  "direccion": "Av. Principal 123",
  "zonaId": 1,
  "zona": "Lima",
  "comprasTotales": 5,
  "comprasCanceladas": 1,
  "montoGastado": 1200.50
}
```

---

#### 2.3 Listar usuarios por rol

```
GET /api/usuarios/rol/{rolNombre}
```

Path params:

- `rolNombre`: nombre del rol (ej: `CLIENTE`, `EMPLEADO`, `ADMIN`).

Response `200`: lista de usuarios con ese rol.

---

#### 2.4 Obtener usuario por ID

```
GET /api/usuarios/{id}
```

Response `200`:

```json
{
  "id": 1,
  "nombres": "Juan",
  "apellidos": "Pérez",
  "email": "juan@example.com",
  "dni": "12345678",
  "telefono": "987654321",
  "direccion": "Av. Principal 123",
  "estado": "ACTIVO",
  "rolId": 2,
  "rol": "CLIENTE",
  "zonaId": 1,
  "zona": "Lima",
  "creadoEn": "2026-06-15T12:00:00Z",
  "actualizadoEn": "2026-06-15T12:00:00Z"
}
```

Response `404` si no existe.

---

#### 2.5 Listar usuarios por estado

```
GET /api/usuarios/estado/{estado}
```

Path params:

- `estado`: valor de `UsuarioEstado` como `ACTIVO`, `INACTIVO`, `BLOQUEADO` o similares.

Response `200`: lista de usuarios con ese estado.

---

#### 2.6 Crear usuario

```
POST /api/usuarios
```

Body (JSON):

```json
{
  "nombres": "Lucía",
  "apellidos": "Rojas",
  "email": "lucia@example.com",
  "password": "secret123",
  "dni": "11223344",
  "telefono": "987654321",
  "direccion": "Calle 789",
  "zonaId": 3,
  "rolId": 2,
  "estado": "ACTIVO"
}
```

Response `201`: objeto `UsuarioResponse` del usuario creado.

---

#### 2.7 Actualizar usuario

```
PUT /api/usuarios/{id}
```

Body (JSON):

```json
{
  "nombres": "Lucía",
  "apellidos": "Rojas",
  "telefono": "999888777",
  "direccion": "Calle 789",
  "zonaId": 3,
  "rolId": 2,
  "estado": "ACTIVO"
}
```

Response `200`: objeto `UsuarioResponse` actualizado.

---

#### 2.8 Eliminar usuario

```
DELETE /api/usuarios/{id}
```

Response `204 No Content`.

---

### 3. Catálogo

#### 3.1 Listar categorías

```
GET /api/categorias
```

Response `200`:

```json
[
  {
    "id": 1,
    "nombre": "Fertilizantes"
  }
]
```

---

#### 3.2 Listar productos

```
GET /api/productos
```

Response `200`: lista de productos.

- Si el usuario está autenticado como cliente, el backend filtra los productos visibles por su zona y solo devuelve aquellos con stock disponible en esa zona.
- Los usuarios con rol `ADMIN` o `EMPLEADO` pueden ver todos los productos activos.
- Los objetos devueltos incluyen `stock` total y `bajoStock` para el frontend.

---

#### 3.3 Obtener producto por ID

```
GET /api/productos/{id}
```

Response `200`: objeto `ProductoResponse`.

---

#### 3.4 Buscar productos por nombre

```
GET /api/productos/buscar?nombre=aspirina
```

Query params:

- `nombre`: texto de búsqueda.

Response `200`: lista de productos cuyo nombre coincide.

---

#### 3.5 Listar productos por categoría

```
GET /api/productos/categoria/{categoriaId}
```

Response `200`: lista de productos de la categoría.

---

#### 3.6 Subir imagen de producto

```
POST /api/productos/imagen
```

Content-Type: multipart/form-data

Form field:

- `imagen`: archivo de imagen

Response `200`:

```json
{
  "imagenUrl": "https://res.cloudinary.com/tu-cloud-name/image/upload/v1234567890/kendallweb/imagen.jpg"
}
```

---

#### 3.7 Crear producto

```
POST /api/productos
```

Body (JSON):

```json
{
  "categoriaId": 1,
  "nombre": "Fertilizante ABC",
  "marca": "Marca XYZ",
  "descripcion": "Fertilizante para cultivos",
  "presentacion": "Bolsa 5kg",
  "unidad": "kg",
  "precio": 120.50,
  "precioOriginal": 150.00,
  "descuentoPorcentaje": 20.0,
  "imagenUrl": "https://res.cloudinary.com/tu-cloud-name/image/upload/v1234567890/kendallweb/imagen.jpg",
  "stock": 100,
  "stockMinimo": 10,
  "almacenId": 4,
  "zonaId": 2,
  "activo": true
}
```

Notas:
- Si `almacenId` se envía, el inventario se crea en ese almacén.
- Si se omite `almacenId` pero se envía `zonaId`, el backend resuelve el primer almacén activo de esa zona.
- Si no se envía ninguno, el backend usa el primer almacén activo disponible.

Response `201`: objeto `ProductoResponse` creado, incluyendo el `stock` inicial y el estado `bajoStock`.

---

#### 3.8 Actualizar producto

```
PUT /api/productos/{id}
```

Body (JSON):

```json
{
  "nombre": "Fertilizante ABC",
  "descripcion": "Fertilizante actualizado",
  "precio": 130.00,
  "stock": 60,
  "categoriaId": 1
}
```

Response `200`: objeto `ProductoResponse` actualizado.

---

#### 3.8 Eliminar producto

```
DELETE /api/productos/{id}
```

Response `204 No Content`.

---

### 4. Pedidos

> Rutas protegidas que requieren `Authorization: Bearer <token>`.

#### 4.1 Crear pedido

```
POST /api/pedidos
```

Body (JSON):

```json
{
  "clienteId": 1,
  "direccionEntrega": "Av. Central 100",
  "total": 450.00,
  "items": [
    { "productoId": 10, "cantidad": 5, "precio": 90.00 },
    { "productoId": 14, "cantidad": 2, "precio": 75.00 }
  ]
}
```

Response `201`: objeto `PedidoResponse`.

---

#### 4.2 Listar mis pedidos

```
GET /api/pedidos/mis-pedidos
```

Response `200`: lista de pedidos del usuario autenticado.

---

#### 4.3 Listar pedidos asignados al empleado

```
GET /api/pedidos/empleado/mis-pedidos
```

Response `200`: lista de pedidos asignados al empleado autenticado.

---

#### 4.4 Listar pedidos del día

```
GET /api/pedidos/dia
```

Response `200`: pedidos del día.

---

#### 4.5 Listar pedidos por estado

```
GET /api/pedidos/estado/{estado}
```

Path params:

- `estado`: valor de `PedidoEstado`, por ejemplo `CREADO`, `EN_PROCESO`, `ENTREGADO`, `CANCELADO`.

Response `200`: lista de pedidos en ese estado.

---

#### 4.6 Solicitar cancelación de pedido

```
POST /api/pedidos/{id}/cancelacion
```

Body (JSON):

```json
{
  "motivo": "Cliente pidió cancelar",
  "comentario": "Cambio de planes"
}
```

Response `200`: objeto `PedidoResponse` con la solicitud de cancelación registrada.

---

#### 4.7 Obtener pedido por ID

```
GET /api/pedidos/{id}
```

Response `200`: objeto `PedidoResponse`.

---

#### 4.8 Listar pedidos por cliente

```
GET /api/pedidos/cliente/{clienteId}
```

Response `200`: lista de pedidos del cliente.

---

#### 4.9 Actualizar estado de pedido

```
PUT /api/pedidos/{id}/estado
```

Body (JSON):

```json
{
  "estado": "EN_PROCESO"
}
```

Response `200`: objeto `PedidoResponse` actualizado.

---

#### 4.10 Agregar seguimiento al pedido

```
POST /api/pedidos/{id}/seguimiento
```

Body (JSON):

```json
{
  "descripcion": "Pedido recogido por repartidor"
}
```

Response `200`: objeto `PedidoResponse` con seguimiento agregado.

---

### 5. Pagos

> Rutas protegidas que requieren `Authorization: Bearer <token>`.

#### 5.1 Registrar pago

```
POST /api/pagos
```

Body (JSON):

```json
{
  "pedidoId": 1,
  "monto": 450.00,
  "metodoPago": "TARJETA",
  "referencia": "ABC123"
}
```

Response `201`: objeto `PagoResponse`.

---

#### 5.2 Simular pago

```
POST /api/pagos/simular
```

Body (JSON):

```json
{
  "pedidoId": 1,
  "monto": 450.00,
  "metodoPago": "TARJETA"
}
```

Response `200`:

```json
{
  "pedidoId": 1,
  "montoSimulado": 450.00,
  "comision": 15.00,
  "total": 465.00,
  "moneda": "PEN"
}
```

---

#### 5.3 Listar pagos

```
GET /api/pagos
```

Response `200`: lista de pagos.

---

#### 5.4 Obtener pago por pedido

```
GET /api/pagos/pedido/{pedidoId}
```

Response `200`: objeto `PagoResponse`.

---

#### 5.5 Actualizar estado de pago

```
PUT /api/pagos/{pagoId}/estado
```

Body (JSON):

```json
{
  "estado": "APROBADO"
}
```

Response `200`: objeto `PagoResponse` actualizado.

---

### 6. Administración / Inventario

> Rutas protegidas que requieren `Authorization: Bearer <token>`.

#### 6.1 Listar roles

```
GET /api/roles
```

Response `200`:

```json
[
  { "id": 1, "nombre": "ADMIN" },
  { "id": 2, "nombre": "CLIENTE" }
]
```

---

#### 6.2 Crear zona

```
POST /api/zonas
```

Body (JSON):

```json
{
  "nombre": "Lima Norte",
  "descripcion": "Zona de cobertura norte",
  "activo": true
}
```

Response `201`: objeto `Zona` creado.

---

#### 6.3 Listar zonas activas

```
GET /api/zonas
```

Response `200`: lista de zonas activas.

---

#### 6.4 Listar almacenes

```
GET /api/almacenes
```

Response `200`: lista de almacenes.

---

#### 6.5 Crear almacén

```
POST /api/almacenes
```

Body (JSON):

```json
{
  "zonaId": 2,
  "nombre": "Almacén Sur",
  "direccion": "Av. Central 123",
  "activo": true
}
```

Response `201`: objeto `Almacen` creado.

---

#### 6.6 Listar inventarios

```
GET /api/inventarios
```

Response `200`: lista de inventarios.

---

#### 6.7 Listar inventarios bajo stock

```
GET /api/inventarios/bajo-stock
```

Response `200`: lista de inventarios con stock bajo.

---

#### 6.8 Reposicionar inventario

```
POST /api/inventarios/{inventarioId}/reposicionar
```

Body (JSON):

```json
{
  "cantidad": 10,
  "motivo": "Recepción de stock",
  "descripcion": "Reposición por nueva entrega"
}
```

Response `200`: objeto `InventarioResponse` actualizado.

---

### 7. IA

#### 7.1 Obtener recomendación de IA

```
POST /api/ai/recommend
```

Body (JSON):

```json
{
  "prompt": "Recomienda productos para tratamiento de plagas en maíz."
}
```

Response `200`:

```json
{
  "text": "Como recomendación..."
}
```

---

## Tipos de datos principales

### UsuarioResponse

- `id`: `Long`
- `nombres`: `String`
- `apellidos`: `String`
- `email`: `String`
- `dni`: `String`
- `telefono`: `String`
- `direccion`: `String`
- `estado`: `UsuarioEstado`
- `rolId`: `Long`
- `rol`: `String`
- `zonaId`: `Long`
- `zona`: `String`
- `creadoEn`: `OffsetDateTime`
- `actualizadoEn`: `OffsetDateTime`

### UsuarioPerfilResponse

- `id`: `Long`
- `nombres`: `String`
- `apellidos`: `String`
- `email`: `String`
- `direccion`: `String`
- `zonaId`: `Long`
- `zona`: `String`
- `comprasTotales`: `Long`
- `comprasCanceladas`: `Long`
- `montoGastado`: `BigDecimal`

### AuthResponse

- `token`: `String`
- `tokenType`: `String`
- `usuario`: `UsuarioResponse`

### Ai request/response

- `prompt`: `String`
- `text`: `String`

---

## Chat en tiempo real (Cliente ↔ Empleado)

### WebSocket STOMP

- Endpoint de conexión: `ws://localhost:8080/ws`
- Destino de aplicación para enviar mensajes: `/app/chat/{pedidoId}`
- Tema para recibir mensajes: `/topic/chat/{pedidoId}`
- Debe incluir la cabecera `Authorization: Bearer <token>` en el handshake CONNECT.

### Rutas REST para chat

#### Listar hilos de chat

```
GET /api/chat/threads
```

Response `200`:

```json
[
  {
    "pedidoId": 12,
    "pedidoCodigo": "PED123",
    "clienteId": 5,
    "clienteNombre": "Juan Pérez",
    "empleadoId": 8,
    "empleadoNombre": "María Gómez",
    "ultimoTexto": "Hola, estoy en camino con tu pedido.",
    "actualizadoEn": "2026-07-15T14:22:10Z"
  }
]
```

#### Listar mensajes de un pedido

```
GET /api/chat/pedidos/{pedidoId}/mensajes
```

Response `200`:

```json
[
  {
    "id": 101,
    "pedidoId": 12,
    "pedidoCodigo": "PED123",
    "emisorId": 5,
    "emisorEmail": "juan@example.com",
    "emisorNombre": "Juan Pérez",
    "emisorRole": "CLIENTE",
    "receptorId": 8,
    "receptorEmail": "maria@example.com",
    "receptorNombre": "María Gómez",
    "receptorRole": "EMPLEADO",
    "texto": "Hola, ¿puedes confirmar la hora de entrega?",
    "creadoEn": "2026-07-15T14:20:00Z"
  }
]
```

#### Enviar mensaje de chat

```
POST /api/chat/mensajes
```

Body (JSON):

```json
{
  "pedidoId": 12,
  "receptorId": 8,
  "texto": "Hola, ¿puedes confirmar la hora de entrega?"
}
```

Response `200`:

```json
{
  "id": 102,
  "pedidoId": 12,
  "pedidoCodigo": "PED123",
  "emisorId": 5,
  "emisorEmail": "juan@example.com",
  "emisorNombre": "Juan Pérez",
  "emisorRole": "CLIENTE",
  "receptorId": 8,
  "receptorEmail": "maria@example.com",
  "receptorNombre": "María Gómez",
  "receptorRole": "EMPLEADO",
  "texto": "Hola, ¿puedes confirmar la hora de entrega?",
  "creadoEn": "2026-07-15T14:21:00Z"
}
```

### Notas de seguridad

- El chat usa el mismo JWT que el resto de la API.
- Solo el cliente asociado al pedido, el empleado asignado y el admin pueden acceder a los mensajes.
- Si un empleado responde a un pedido sin empleado asignado, el pedido se asigna automáticamente.

---

## Notas

- El frontend debe enviar `Authorization: Bearer <token>` en todas las rutas protegidas.
- Los endpoints de catálogo como `/api/productos` y `/api/categorias` pueden usarse sin autenticación para cargar el catálogo.
- Los endpoints de administración e inventario requieren rol `ADMIN`.
- Los endpoints de pedidos y pagos requieren rol `CLIENTE` o `EMPLEADO` según corresponda.
- El endpoint de solicitud de empleado es público, pero el registro de usuario normal requiere rol `CLIENTE` por defecto al momento de registrarse por primera vez.
- Solo el admin puede cambiar el rol de un usuario a `EMPLEADO` o `ADMIN` desde la ruta de actualización de usuario.
- El cliente debe poder chatear con el empleado asignado a su pedido usando WebSockets y REST.
- Solo el admin puede aceptar o rechazar solicitudes de empleado, lo que cambia el rol del usuario a `EMPLEADO` si es aceptado.
- El endpoint de IA es público para que el frontend pueda usarlo para recomendaciones sin necesidad de autenticación, pero se puede proteger si se desea limitar su uso.
- La IA es solo para el rol `CLIENTE` pero no guarda historial de consultas, es decir, no se asocia a un usuario específico.
- Los pedidos y pagos dependen de la sesión de usuario autenticada.
- Los roles y zonas se usan para el registro y para filtrar/validar usuarios.
- Existe un modo invitado para el catálogo, pero no para pedidos o pagos, ya que se requiere autenticación para esas acciones.

## Tecnologías del backend

- Spring Boot
- Spring Security con JWT
- Spring Data JPA con Hibernate
- PostgreSQL
- Spring devtools
- Spring Web
- Spring websocket
- Spring Actuator

## Por agregar para futuras versiones
- estadisticas de ventas, compras, clientes, productos, etc. Para el dashboard del admin.
- ver el tema de inventario, stock actual y stock mínimo, para que el admin pueda ver qué productos están bajos de stock y reponerlos. Cuando es stock mínimo, el sistema debería enviar una alerta al admin para que reponga el inventario (verificar si ya existe).
- El stock actual de inventario se calcula según las ventas y reposiciones, cuando un cliente realiza una compra se debe restar del stock actual del inventario , asi mismo el admin al crear un nuevo producto se debe registrar en el inventario y con su respectivo almacen con su region (Esto en el frontend) En el archivo CrearProducto.tsx al momento de crear un nuevo producto, en el backend ya existe una tabla inventarios y Almacen. En el frontend al momento de crear un producto, se debe enviar el id del almacen y la cantidad inicial de stock y el minimo para la alerta, para que el backend cree un registro en la tabla inventarios con el producto, almacen y stock inicial. El admin puede ver y crear los productos, nuevas zonas y nuevos almacenes. En el frontend en la parte crear Producto se le debe dar los campos necesarios para que el admin pueda crear. Admin puede crear nuevas zonas para los clientes y empleados, para que el sistema pueda filtrar los productos según la zona del cliente y segun se registre, como tambien puede crear nuevos almacenes y posteriormente poder crear productos en ese almacen.
- El cliente debe ver los productos disponibles en su zona, y el admin debe poder ver los productos de todas las zonas.

-Corregir el monitoreo del proceso del pedido del cliente, para que el cliente pueda ver el estado de su pedido y el empleado pueda actualizarlo. El cliente debe poder ver el historial de sus pedidos y el estado de cada uno. El empleado debe poder ver los pedidos asignados a él y actualizar su estado.
-Corregir el chat en tiempo real entre cliente y empleado para el rol cliente, para que el cliente pueda comunicarse con el empleado asignado a su pedido y el empleado pueda responder. Se evidencia retraso en tiempo real del mensaje y solo aparece los del empleado cuando el cliente actualiza la pagina o cambia de vista. (El chat del empleado funciona correctamente, pero el del cliente no). Se debe corregir para que el cliente pueda ver los mensajes en tiempo real sin necesidad de actualizar la página.