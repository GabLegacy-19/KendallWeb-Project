package com.kendall.crop.kendallweb.dto;

public record CrearZonaRequest(
    String nombre,
    String descripcion,
    Boolean activo
) {
}
