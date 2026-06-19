package com.kendall.crop.kendallweb.dto;

import org.springframework.web.multipart.MultipartFile;

public record CrearProductoMultipartRequest(
    Long categoriaId,
    String nombre,
    String marca,
    String descripcion,
    String presentacion,
    String unidad,
    java.math.BigDecimal precio,
    java.math.BigDecimal precioOriginal,
    java.math.BigDecimal descuentoPorcentaje,
    MultipartFile imagen,
    Boolean activo
) {
}
