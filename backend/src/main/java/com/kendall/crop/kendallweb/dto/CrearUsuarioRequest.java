package com.kendall.crop.kendallweb.dto;

import com.kendall.crop.kendallweb.entity.UsuarioEstado;

public record CrearUsuarioRequest(
    String nombres,
    String apellidos,
    String email,
    String password,
    String dni,
    String telefono,
    String direccion,
    Long zonaId,
    Long rolId,
    UsuarioEstado estado
) {
}
