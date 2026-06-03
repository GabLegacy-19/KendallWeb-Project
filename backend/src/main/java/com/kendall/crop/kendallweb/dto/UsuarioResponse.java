package com.kendall.crop.kendallweb.dto;

import com.kendall.crop.kendallweb.entity.UsuarioEstado;
import java.time.OffsetDateTime;

public record UsuarioResponse(
    Long id,
    String nombres,
    String apellidos,
    String email,
    String dni,
    String telefono,
    String direccion,
    UsuarioEstado estado,
    Long rolId,
    String rol,
    Long zonaId,
    String zona,
    OffsetDateTime creadoEn,
    OffsetDateTime actualizadoEn
) {
}
