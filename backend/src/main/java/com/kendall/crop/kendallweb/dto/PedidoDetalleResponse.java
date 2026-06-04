package com.kendall.crop.kendallweb.dto;

import java.math.BigDecimal;

public record PedidoDetalleResponse(
    Long id,
    Long productoId,
    String producto,
    Integer cantidad,
    BigDecimal precioUnitario,
    BigDecimal subtotal
) {
}
