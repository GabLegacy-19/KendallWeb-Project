package com.kendall.crop.kendallweb.dto;

public record CrearMovimientoInventarioRequest(
    Integer cantidad,
    String motivo,
    String referencia
) {
}
