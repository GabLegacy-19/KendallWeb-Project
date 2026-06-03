INSERT INTO usuarios (
    rol_id,
    zona_id,
    nombres,
    apellidos,
    email,
    password_hash,
    dni,
    telefono,
    direccion,
    estado
)
SELECT
    r.id,
    z.id,
    'Admin',
    'Kendall',
    'admin@kendallweb.pe',
    source_user.password_hash,
    '70000001',
    '900000001',
    'Oficina central',
    'ACTIVO'
FROM roles r
JOIN zonas z ON z.nombre = 'Ancash'
JOIN usuarios source_user ON source_user.email = 'renzo@gmail.com'
WHERE r.nombre = 'ADMIN'
  AND NOT EXISTS (SELECT 1 FROM usuarios u WHERE u.email = 'admin@kendallweb.pe');

INSERT INTO usuarios (
    rol_id,
    zona_id,
    nombres,
    apellidos,
    email,
    password_hash,
    dni,
    telefono,
    direccion,
    estado
)
SELECT
    r.id,
    z.id,
    'Empleado',
    'Ventas',
    'empleado@kendallweb.pe',
    source_user.password_hash,
    '70000002',
    '900000002',
    'Sucursal Ancash',
    'ACTIVO'
FROM roles r
JOIN zonas z ON z.nombre = 'Ancash'
JOIN usuarios source_user ON source_user.email = 'renzo@gmail.com'
WHERE r.nombre = 'EMPLEADO'
  AND NOT EXISTS (SELECT 1 FROM usuarios u WHERE u.email = 'empleado@kendallweb.pe');
