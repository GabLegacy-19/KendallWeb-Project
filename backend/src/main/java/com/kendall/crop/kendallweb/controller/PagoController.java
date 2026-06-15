package com.kendall.crop.kendallweb.controller;

import com.kendall.crop.kendallweb.dto.ActualizarPagoEstadoRequest;
import com.kendall.crop.kendallweb.dto.CrearPagoRequest;
import com.kendall.crop.kendallweb.dto.PagoResponse;
import com.kendall.crop.kendallweb.dto.SimularPagoRequest;
import com.kendall.crop.kendallweb.dto.SimularPagoResponse;
import com.kendall.crop.kendallweb.service.PagoService;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/pagos")
public class PagoController {

    private final PagoService pagoService;

    public PagoController(PagoService pagoService) {
        this.pagoService = pagoService;
    }

    @PostMapping
    public ResponseEntity<PagoResponse> registrarPago(
        @RequestBody CrearPagoRequest request,
        Authentication authentication
    ) {
        return ResponseEntity.status(HttpStatus.CREATED).body(pagoService.registrarPago(request, authentication));
    }

    @PostMapping("/simular")
    public SimularPagoResponse simularPago(
        @RequestBody SimularPagoRequest request,
        Authentication authentication
    ) {
        return pagoService.simularPago(request, authentication);
    }

    @GetMapping
    public List<PagoResponse> listarPagos(Authentication authentication) {
        return pagoService.listarPagos(authentication);
    }

    @GetMapping("/pedido/{pedidoId}")
    public PagoResponse obtenerPagoPorPedido(@PathVariable Long pedidoId, Authentication authentication) {
        return pagoService.obtenerPagoPorPedido(pedidoId, authentication);
    }

    @PutMapping("/{pagoId}/estado")
    public PagoResponse actualizarEstado(
        @PathVariable Long pagoId,
        @RequestBody ActualizarPagoEstadoRequest request,
        Authentication authentication
    ) {
        return pagoService.actualizarEstado(pagoId, request.estado(), authentication);
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<String> handleBadRequest(IllegalArgumentException exception) {
        return ResponseEntity.badRequest().body(exception.getMessage());
    }
}
