package com.kendall.crop.kendallweb.dto;

public record CategoriaResponse(
    Long id,
    String nombre,
    String descripcion,
    Boolean activo
) {
}
