package com.kendall.crop.kendallweb.dto;

public record CrearSeguimientoPedidoRequest(
    String titulo,
    String descripcion,
    String estado,
    Boolean completado
) {
}
