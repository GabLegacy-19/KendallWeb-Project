package com.kendall.crop.kendallweb.dto;

public record SolicitudEmpleadoRequest(
    String nombres,
    String apellidos,
    String email,
    String password,
    String dni,
    String telefono,
    String direccion,
    Long zonaId
) {
}
