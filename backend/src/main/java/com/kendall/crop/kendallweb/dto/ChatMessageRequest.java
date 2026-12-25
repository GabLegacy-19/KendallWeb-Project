package com.kendall.crop.kendallweb.dto;

public record ChatMessageRequest(
    Long pedidoId,
    Long receptorId,
    String texto
) {
}
