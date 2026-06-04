package com.kendall.crop.kendallweb.dto;

import java.time.OffsetDateTime;

public record InventarioResponse(
    Long id,
    Long productoId,
    String producto,
    Long almacenId,
    String almacen,
    Long zonaId,
    String zona,
    Integer stockActual,
    Integer stockMinimo,
    Boolean bajoStock,
    OffsetDateTime actualizadoEn
) {
}
