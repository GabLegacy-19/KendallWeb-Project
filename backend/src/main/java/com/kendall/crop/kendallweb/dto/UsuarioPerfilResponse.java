package com.kendall.crop.kendallweb.dto;

import java.math.BigDecimal;

public record UsuarioPerfilResponse(
    Long id,
    String nombres,
    String apellidos,
    String email,
    String direccion,
    Long zonaId,
    String zona,
    Long comprasTotales,
    Long comprasCanceladas,
    BigDecimal montoGastado
) {
}
