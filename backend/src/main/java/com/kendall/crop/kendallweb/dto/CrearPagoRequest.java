package com.kendall.crop.kendallweb.dto;

import com.kendall.crop.kendallweb.entity.PagoMetodo;

public record CrearPagoRequest(
    Long pedidoId,
    PagoMetodo metodo,
    String codigoOperacion
) {
}
