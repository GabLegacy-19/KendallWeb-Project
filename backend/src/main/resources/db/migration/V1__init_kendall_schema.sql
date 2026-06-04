CREATE TABLE IF NOT EXISTS roles (
    id BIGSERIAL PRIMARY KEY,
    nombre VARCHAR(30) NOT NULL UNIQUE,
    descripcion VARCHAR(120)
);

CREATE TABLE IF NOT EXISTS zonas (
    id BIGSERIAL PRIMARY KEY,
    nombre VARCHAR(80) NOT NULL UNIQUE,
    descripcion VARCHAR(200),
    activo BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS usuarios (
    id BIGSERIAL PRIMARY KEY,
    rol_id BIGINT NOT NULL REFERENCES roles(id),
    zona_id BIGINT REFERENCES zonas(id),
    nombres VARCHAR(120) NOT NULL,
    apellidos VARCHAR(120),
    email VARCHAR(160) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    dni VARCHAR(20) UNIQUE,
    telefono VARCHAR(30),
    direccion VARCHAR(220),
    estado VARCHAR(20) NOT NULL DEFAULT 'ACTIVO',
    creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    actualizado_en TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT usuarios_estado_chk CHECK (estado IN ('ACTIVO', 'INACTIVO', 'BLOQUEADO'))
);

CREATE TABLE IF NOT EXISTS categorias (
    id BIGSERIAL PRIMARY KEY,
    nombre VARCHAR(80) NOT NULL UNIQUE,
    descripcion VARCHAR(200),
    activo BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS almacenes (
    id BIGSERIAL PRIMARY KEY,
    zona_id BIGINT NOT NULL REFERENCES zonas(id),
    nombre VARCHAR(100) NOT NULL,
    direccion VARCHAR(220),
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    UNIQUE (zona_id, nombre)
);

CREATE TABLE IF NOT EXISTS productos (
    id BIGSERIAL PRIMARY KEY,
    categoria_id BIGINT NOT NULL REFERENCES categorias(id),
    nombre VARCHAR(160) NOT NULL,
    marca VARCHAR(100),
    descripcion TEXT,
    presentacion VARCHAR(100),
    unidad VARCHAR(50) NOT NULL,
    precio NUMERIC(10, 2) NOT NULL,
    precio_original NUMERIC(10, 2),
    descuento_porcentaje NUMERIC(5, 2),
    imagen_url TEXT,
    rating NUMERIC(3, 2) NOT NULL DEFAULT 0,
    cantidad_resenas INTEGER NOT NULL DEFAULT 0,
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    actualizado_en TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT productos_precio_chk CHECK (precio >= 0),
    CONSTRAINT productos_rating_chk CHECK (rating >= 0 AND rating <= 5)
);

CREATE TABLE IF NOT EXISTS inventarios (
    id BIGSERIAL PRIMARY KEY,
    producto_id BIGINT NOT NULL REFERENCES productos(id),
    almacen_id BIGINT NOT NULL REFERENCES almacenes(id),
    stock_actual INTEGER NOT NULL DEFAULT 0,
    stock_minimo INTEGER NOT NULL DEFAULT 0,
    actualizado_en TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (producto_id, almacen_id),
    CONSTRAINT inventarios_stock_actual_chk CHECK (stock_actual >= 0),
    CONSTRAINT inventarios_stock_minimo_chk CHECK (stock_minimo >= 0)
);

CREATE TABLE IF NOT EXISTS movimientos_inventario (
    id BIGSERIAL PRIMARY KEY,
    inventario_id BIGINT NOT NULL REFERENCES inventarios(id),
    usuario_id BIGINT REFERENCES usuarios(id),
    tipo VARCHAR(20) NOT NULL,
    cantidad INTEGER NOT NULL,
    motivo VARCHAR(180),
    referencia VARCHAR(80),
    creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT movimientos_tipo_chk CHECK (tipo IN ('ENTRADA', 'SALIDA', 'AJUSTE')),
    CONSTRAINT movimientos_cantidad_chk CHECK (cantidad > 0)
);

CREATE TABLE IF NOT EXISTS pedidos (
    id BIGSERIAL PRIMARY KEY,
    codigo VARCHAR(30) NOT NULL UNIQUE,
    cliente_id BIGINT NOT NULL REFERENCES usuarios(id),
    empleado_id BIGINT REFERENCES usuarios(id),
    zona_id BIGINT REFERENCES zonas(id),
    direccion_entrega VARCHAR(220) NOT NULL,
    subtotal NUMERIC(10, 2) NOT NULL DEFAULT 0,
    costo_envio NUMERIC(10, 2) NOT NULL DEFAULT 0,
    total NUMERIC(10, 2) NOT NULL DEFAULT 0,
    estado VARCHAR(30) NOT NULL DEFAULT 'PENDIENTE',
    creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    actualizado_en TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT pedidos_estado_chk CHECK (estado IN ('PENDIENTE', 'EN_PROCESO', 'DESPACHADO', 'EN_RUTA', 'ENTREGADO', 'CANCELADO')),
    CONSTRAINT pedidos_total_chk CHECK (total >= 0)
);

CREATE TABLE IF NOT EXISTS pedido_detalles (
    id BIGSERIAL PRIMARY KEY,
    pedido_id BIGINT NOT NULL REFERENCES pedidos(id) ON DELETE CASCADE,
    producto_id BIGINT NOT NULL REFERENCES productos(id),
    cantidad INTEGER NOT NULL,
    precio_unitario NUMERIC(10, 2) NOT NULL,
    subtotal NUMERIC(10, 2) NOT NULL,
    CONSTRAINT pedido_detalles_cantidad_chk CHECK (cantidad > 0),
    CONSTRAINT pedido_detalles_precio_chk CHECK (precio_unitario >= 0)
);

CREATE TABLE IF NOT EXISTS pagos (
    id BIGSERIAL PRIMARY KEY,
    pedido_id BIGINT NOT NULL UNIQUE REFERENCES pedidos(id) ON DELETE CASCADE,
    metodo VARCHAR(30) NOT NULL,
    estado VARCHAR(30) NOT NULL DEFAULT 'PENDIENTE',
    monto NUMERIC(10, 2) NOT NULL,
    codigo_operacion VARCHAR(80),
    pagado_en TIMESTAMPTZ,
    creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT pagos_metodo_chk CHECK (metodo IN ('TARJETA', 'TRANSFERENCIA', 'CONTRAENTREGA')),
    CONSTRAINT pagos_estado_chk CHECK (estado IN ('PENDIENTE', 'PAGADO', 'RECHAZADO', 'REEMBOLSADO')),
    CONSTRAINT pagos_monto_chk CHECK (monto >= 0)
);

CREATE TABLE IF NOT EXISTS seguimiento_pedido (
    id BIGSERIAL PRIMARY KEY,
    pedido_id BIGINT NOT NULL REFERENCES pedidos(id) ON DELETE CASCADE,
    titulo VARCHAR(80) NOT NULL,
    descripcion VARCHAR(220),
    estado VARCHAR(30) NOT NULL,
    completado BOOLEAN NOT NULL DEFAULT FALSE,
    creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_usuarios_rol ON usuarios(rol_id);
CREATE INDEX IF NOT EXISTS idx_productos_categoria ON productos(categoria_id);
CREATE INDEX IF NOT EXISTS idx_inventarios_producto ON inventarios(producto_id);
CREATE INDEX IF NOT EXISTS idx_pedidos_cliente ON pedidos(cliente_id);
CREATE INDEX IF NOT EXISTS idx_pedidos_empleado ON pedidos(empleado_id);
CREATE INDEX IF NOT EXISTS idx_pedidos_estado ON pedidos(estado);

INSERT INTO roles (nombre, descripcion) VALUES
('ADMIN', 'Administrador del sistema'),
('EMPLEADO', 'Empleado de ventas'),
('CLIENTE', 'Cliente registrado')
ON CONFLICT (nombre) DO NOTHING;

INSERT INTO zonas (nombre, descripcion) VALUES
('Ancash', 'Zona comercial Ancash'),
('La Libertad', 'Zona comercial La Libertad'),
('Norte Chico', 'Zona comercial Norte Chico')
ON CONFLICT (nombre) DO NOTHING;

INSERT INTO categorias (nombre, descripcion) VALUES
('Fungicidas', 'Productos para control de hongos'),
('Herbicidas', 'Productos para control de malezas'),
('Insecticidas', 'Productos para control de insectos'),
('Fertilizantes', 'Fertilizantes agricolas'),
('Foliares', 'Productos de aplicacion foliar'),
('Semillas', 'Semillas agricolas'),
('Equipos y herramientas', 'Herramientas para trabajo agricola')
ON CONFLICT (nombre) DO NOTHING;

INSERT INTO almacenes (zona_id, nombre, direccion)
SELECT z.id, 'Almacen ' || z.nombre, 'Direccion principal ' || z.nombre
FROM zonas z
ON CONFLICT (zona_id, nombre) DO NOTHING;
