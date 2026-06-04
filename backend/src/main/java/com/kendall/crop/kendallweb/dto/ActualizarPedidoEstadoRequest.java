package com.kendall.crop.kendallweb.dto;

import com.kendall.crop.kendallweb.entity.PedidoEstado;

public record ActualizarPedidoEstadoRequest(
    PedidoEstado estado,
    String descripcion
) {
}
