package com.kendall.crop.kendallweb.dto;

import com.kendall.crop.kendallweb.entity.PagoEstado;
import com.kendall.crop.kendallweb.entity.PagoMetodo;
import java.math.BigDecimal;
import java.time.OffsetDateTime;

public record PagoResponse(
    Long id,
    Long pedidoId,
    String pedidoCodigo,
    PagoMetodo metodo,
    PagoEstado estado,
    BigDecimal monto,
    String codigoOperacion,
    OffsetDateTime pagadoEn,
    OffsetDateTime creadoEn
) {
}
