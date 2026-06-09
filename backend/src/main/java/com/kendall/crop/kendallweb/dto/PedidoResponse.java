package com.kendall.crop.kendallweb.dto;

import com.kendall.crop.kendallweb.entity.PedidoEstado;
import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.List;

public record PedidoResponse(
    Long id,
    String codigo,
    Long clienteId,
    String cliente,
    Long empleadoId,
    String empleado,
    Long zonaId,
    String zona,
    String direccionEntrega,
    BigDecimal subtotal,
    BigDecimal costoEnvio,
    BigDecimal total,
    PedidoEstado estado,
    OffsetDateTime creadoEn,
    OffsetDateTime actualizadoEn,
    List<PedidoDetalleResponse> detalles,
    List<SeguimientoPedidoResponse> seguimiento
) {
}
