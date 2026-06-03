INSERT INTO productos (
    categoria_id,
    nombre,
    marca,
    descripcion,
    presentacion,
    unidad,
    precio,
    precio_original,
    descuento_porcentaje,
    imagen_url,
    rating,
    cantidad_resenas
)
SELECT c.id, 'Amistar Xtra 280 SC', 'Syngenta', 'Fungicida sistemico para cultivos de papa y maiz.', 'Botella 1L', 'litro', 67.90, 89.90, 25.00, 'https://images.unsplash.com/photo-1648712789651-67268f1bb4bd?auto=format&fit=crop&w=900&q=80', 4.50, 43
FROM categorias c
WHERE c.nombre = 'Fungicidas'
  AND NOT EXISTS (SELECT 1 FROM productos p WHERE p.nombre = 'Amistar Xtra 280 SC');

INSERT INTO productos (
    categoria_id,
    nombre,
    marca,
    descripcion,
    presentacion,
    unidad,
    precio,
    precio_original,
    descuento_porcentaje,
    imagen_url,
    rating,
    cantidad_resenas
)
SELECT c.id, 'Roundup Max', 'Bayer', 'Herbicida total para control de malezas.', 'Botella 1L', 'litro', 45.00, NULL, NULL, 'https://images.unsplash.com/photo-1648712788764-a2447a2d01d9?auto=format&fit=crop&w=900&q=80', 4.80, 67
FROM categorias c
WHERE c.nombre = 'Herbicidas'
  AND NOT EXISTS (SELECT 1 FROM productos p WHERE p.nombre = 'Roundup Max');

INSERT INTO productos (
    categoria_id,
    nombre,
    marca,
    descripcion,
    presentacion,
    unidad,
    precio,
    precio_original,
    descuento_porcentaje,
    imagen_url,
    rating,
    cantidad_resenas
)
SELECT c.id, 'Nitrato de Potasio Premium', 'Yara', 'Fertilizante de alta pureza para nutricion vegetal.', 'Saco 25kg', 'kg', 89.50, 119.90, 25.00, 'https://images.unsplash.com/photo-1611242643157-f7413c336373?auto=format&fit=crop&w=900&q=80', 4.60, 34
FROM categorias c
WHERE c.nombre = 'Fertilizantes'
  AND NOT EXISTS (SELECT 1 FROM productos p WHERE p.nombre = 'Nitrato de Potasio Premium');

INSERT INTO productos (
    categoria_id,
    nombre,
    marca,
    descripcion,
    presentacion,
    unidad,
    precio,
    precio_original,
    descuento_porcentaje,
    imagen_url,
    rating,
    cantidad_resenas
)
SELECT c.id, 'Engeo', 'Syngenta', 'Insecticida para control de plagas en cultivos extensivos.', 'Botella 1L', 'litro', 124.90, NULL, NULL, 'https://images.unsplash.com/photo-1648712789651-67268f1bb4bd?auto=format&fit=crop&w=900&q=80', 4.70, 56
FROM categorias c
WHERE c.nombre = 'Insecticidas'
  AND NOT EXISTS (SELECT 1 FROM productos p WHERE p.nombre = 'Engeo');

INSERT INTO productos (
    categoria_id,
    nombre,
    marca,
    descripcion,
    presentacion,
    unidad,
    precio,
    precio_original,
    descuento_porcentaje,
    imagen_url,
    rating,
    cantidad_resenas
)
SELECT c.id, 'Stoller X-Cyte', 'Stoller', 'Bioestimulante foliar para mejorar desarrollo del cultivo.', 'Botella 1L', 'litro', 156.00, 195.00, 20.00, 'https://images.unsplash.com/photo-1648712788764-a2447a2d01d9?auto=format&fit=crop&w=900&q=80', 4.90, 28
FROM categorias c
WHERE c.nombre = 'Foliares'
  AND NOT EXISTS (SELECT 1 FROM productos p WHERE p.nombre = 'Stoller X-Cyte');

INSERT INTO productos (
    categoria_id,
    nombre,
    marca,
    descripcion,
    presentacion,
    unidad,
    precio,
    precio_original,
    descuento_porcentaje,
    imagen_url,
    rating,
    cantidad_resenas
)
SELECT c.id, 'Urea 46%', 'Chemie', 'Fertilizante nitrogenado para cultivos de alto rendimiento.', 'Saco 50kg', 'kg', 52.00, NULL, NULL, 'https://images.unsplash.com/photo-1512360117454-22f9188c2379?auto=format&fit=crop&w=900&q=80', 4.40, 89
FROM categorias c
WHERE c.nombre = 'Fertilizantes'
  AND NOT EXISTS (SELECT 1 FROM productos p WHERE p.nombre = 'Urea 46%');

INSERT INTO inventarios (producto_id, almacen_id, stock_actual, stock_minimo)
SELECT p.id, a.id, seed.stock_actual, seed.stock_minimo
FROM (
    VALUES
        ('Amistar Xtra 280 SC', 'Almacen Ancash', 64, 30),
        ('Roundup Max', 'Almacen La Libertad', 38, 25),
        ('Nitrato de Potasio Premium', 'Almacen Norte Chico', 52, 35),
        ('Engeo', 'Almacen Ancash', 19, 20),
        ('Stoller X-Cyte', 'Almacen La Libertad', 41, 24),
        ('Urea 46%', 'Almacen Norte Chico', 24, 30)
) AS seed(producto_nombre, almacen_nombre, stock_actual, stock_minimo)
JOIN productos p ON p.nombre = seed.producto_nombre
JOIN almacenes a ON a.nombre = seed.almacen_nombre
ON CONFLICT (producto_id, almacen_id) DO NOTHING;
