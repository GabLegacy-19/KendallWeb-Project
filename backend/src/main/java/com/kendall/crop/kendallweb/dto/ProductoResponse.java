package com.kendall.crop.kendallweb.dto;

import java.math.BigDecimal;

public record ProductoResponse(
    Long id,
    String nombre,
    String marca,
    Long categoriaId,
    String categoria,
    String descripcion,
    String presentacion,
    String unidad,
    BigDecimal precio,
    BigDecimal precioOriginal,
    BigDecimal descuentoPorcentaje,
    String imagenUrl,
    BigDecimal rating,
    Integer cantidadResenas,
    Boolean activo,
    Integer stockTotal,
    Boolean bajoStock
) {
}
