package com.kendall.crop.kendallweb.dto;

public record SimularPagoResponse(
    boolean aprobado,
    String estado,
    String mensaje,
    String codigoOperacion,
    PagoResponse pago
) {
}
