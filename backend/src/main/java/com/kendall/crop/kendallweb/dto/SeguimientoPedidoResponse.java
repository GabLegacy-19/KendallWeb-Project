package com.kendall.crop.kendallweb.dto;

import java.time.OffsetDateTime;

public record SeguimientoPedidoResponse(
    Long id,
    String titulo,
    String descripcion,
    String estado,
    Boolean completado,
    OffsetDateTime creadoEn
) {
}
