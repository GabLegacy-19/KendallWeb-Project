package com.kendall.crop.kendallweb.dto;

import java.time.OffsetDateTime;

public record ChatThreadResponse(
    Long pedidoId,
    String pedidoCodigo,
    Long clienteId,
    String clienteNombre,
    Long empleadoId,
    String empleadoNombre,
    String ultimoTexto,
    OffsetDateTime actualizadoEn
) {
}
