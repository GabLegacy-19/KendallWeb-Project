ALTER TABLE pedidos DROP CONSTRAINT IF EXISTS pedidos_estado_chk;

ALTER TABLE pedidos ADD CONSTRAINT pedidos_estado_chk
CHECK (estado IN (
    'PENDIENTE',
    'EN_PROCESO',
    'DESPACHADO',
    'EN_RUTA',
    'ENTREGADO',
    'SOLICITUD_CANCELACION',
    'CANCELADO'
));
