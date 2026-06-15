package com.kendall.crop.kendallweb.dto;

public record SimularPagoRequest(
    Long pedidoId,
    String titular,
    String numeroTarjeta,
    Integer mesExpiracion,
    Integer anioExpiracion,
    String cvv
) {
}
