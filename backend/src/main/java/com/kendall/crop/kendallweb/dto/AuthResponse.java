package com.kendall.crop.kendallweb.dto;

public record AuthResponse(
    String token,
    String tokenType,
    UsuarioResponse usuario
) {
}
