package com.kendall.crop.kendallweb.dto;

import java.time.OffsetDateTime;

public record ChatMessageResponse(
    Long id,
    Long pedidoId,
    String pedidoCodigo,
    Long emisorId,
    String emisorEmail,
    String emisorNombre,
    String emisorRole,
    Long receptorId,
    String receptorEmail,
    String receptorNombre,
    String receptorRole,
    String texto,
    OffsetDateTime creadoEn
) {
}
