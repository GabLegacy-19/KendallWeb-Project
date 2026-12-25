package com.kendall.crop.kendallweb.dto;

public record CrearAlmacenRequest(
    Long zonaId,
    String nombre,
    String direccion,
    Boolean activo
) {
}
