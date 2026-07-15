package com.kendall.crop.kendallweb.dto;

import java.math.BigDecimal;

public record ActualizarProductoRequest(
    Long categoriaId,
    String nombre,
    String marca,
    String descripcion,
    String presentacion,
    String unidad,
    BigDecimal precio,
    BigDecimal precioOriginal,
    BigDecimal descuentoPorcentaje,
    String imagenUrl,
    Integer stock,
    Boolean activo
) {
}
