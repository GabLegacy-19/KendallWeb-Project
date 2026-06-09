package com.kendall.crop.kendallweb.dto;

import com.kendall.crop.kendallweb.entity.UsuarioEstado;

public record ActualizarUsuarioRequest(
    String nombres,
    String apellidos,
    String telefono,
    String direccion,
    Long zonaId,
    Long rolId,
    UsuarioEstado estado
) {
}
