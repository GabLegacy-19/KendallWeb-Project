package com.kendall.crop.kendallweb.dto;

public record CrearPedidoItemRequest(
    Long productoId,
    Integer cantidad
) {
}
