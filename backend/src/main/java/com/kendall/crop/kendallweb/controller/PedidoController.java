package com.kendall.crop.kendallweb.controller;

import com.kendall.crop.kendallweb.dto.ActualizarPedidoEstadoRequest;
import com.kendall.crop.kendallweb.dto.CrearSeguimientoPedidoRequest;
import com.kendall.crop.kendallweb.dto.CrearPedidoRequest;
import com.kendall.crop.kendallweb.dto.PedidoResponse;
import com.kendall.crop.kendallweb.dto.SolicitudCancelacionRequest;
import com.kendall.crop.kendallweb.entity.PedidoEstado;
import com.kendall.crop.kendallweb.service.PedidoService;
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
@RequestMapping("/api/pedidos")
public class PedidoController {

    private final PedidoService pedidoService;

    public PedidoController(PedidoService pedidoService) {
        this.pedidoService = pedidoService;
    }

    @PostMapping
    public ResponseEntity<PedidoResponse> crearPedido(
        @RequestBody CrearPedidoRequest request,
        Authentication authentication
    ) {
        return ResponseEntity.status(HttpStatus.CREATED).body(pedidoService.crearPedido(request, authentication));
    }

    @GetMapping("/mis-pedidos")
    public List<PedidoResponse> listarMisPedidos(Authentication authentication) {
        return pedidoService.listarMisPedidos(authentication);
    }

    @GetMapping("/empleado/mis-pedidos")
    public List<PedidoResponse> listarPedidosAsignados(Authentication authentication) {
        return pedidoService.listarPedidosAsignados(authentication);
    }

    @GetMapping("/dia")
    public List<PedidoResponse> listarPedidosDelDia(Authentication authentication) {
        return pedidoService.listarPedidosDelDia(authentication);
    }

    @GetMapping("/estado/{estado}")
    public List<PedidoResponse> listarPedidosPorEstado(
        @PathVariable PedidoEstado estado,
        Authentication authentication
    ) {
        return pedidoService.listarPedidosPorEstado(estado, authentication);
    }

    @PostMapping("/{id}/cancelacion")
    public PedidoResponse solicitarCancelacion(
        @PathVariable Long id,
        @RequestBody SolicitudCancelacionRequest request,
        Authentication authentication
    ) {
        return pedidoService.solicitarCancelacion(id, request, authentication);
    }

    @GetMapping("/{id}")
    public PedidoResponse obtenerPedido(@PathVariable Long id, Authentication authentication) {
        return pedidoService.obtenerPedido(id, authentication);
    }

    @GetMapping("/cliente/{clienteId}")
    public List<PedidoResponse> listarPedidosPorCliente(@PathVariable Long clienteId) {
        return pedidoService.listarPedidosPorCliente(clienteId);
    }

    @PutMapping("/{id}/estado")
    public PedidoResponse actualizarEstado(
        @PathVariable Long id,
        @RequestBody ActualizarPedidoEstadoRequest request,
        Authentication authentication
    ) {
        return pedidoService.actualizarEstado(id, request, authentication);
    }

    @PostMapping("/{id}/seguimiento")
    public PedidoResponse agregarSeguimiento(
        @PathVariable Long id,
        @RequestBody CrearSeguimientoPedidoRequest request,
        Authentication authentication
    ) {
        return pedidoService.agregarSeguimiento(id, request, authentication);
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<String> handleBadRequest(IllegalArgumentException exception) {
        return ResponseEntity.badRequest().body(exception.getMessage());
    }
}
