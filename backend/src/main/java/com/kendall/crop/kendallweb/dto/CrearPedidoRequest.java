package com.kendall.crop.kendallweb.dto;

import java.util.List;

public record CrearPedidoRequest(
    String direccionEntrega,
    Long zonaId,
    List<CrearPedidoItemRequest> items
) {
}
