package com.kendall.crop.kendallweb.dto;

import java.time.OffsetDateTime;

public record ChatThreadResponse(
    Long pedidoId,
    String pedidoCodigo,
    String pedidoEstado,
    Long clienteId,
    String clienteNombre,
    Long empleadoId,
    String empleadoNombre,
    String ultimoTexto,
    OffsetDateTime actualizadoEn
) {
}
