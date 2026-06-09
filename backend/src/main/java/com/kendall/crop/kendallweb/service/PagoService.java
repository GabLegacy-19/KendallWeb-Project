package com.kendall.crop.kendallweb.service;

import com.kendall.crop.kendallweb.dto.CrearPagoRequest;
import com.kendall.crop.kendallweb.dto.PagoResponse;
import com.kendall.crop.kendallweb.entity.Pago;
import com.kendall.crop.kendallweb.entity.PagoEstado;
import com.kendall.crop.kendallweb.entity.PagoMetodo;
import com.kendall.crop.kendallweb.entity.Pedido;
import com.kendall.crop.kendallweb.entity.PedidoEstado;
import com.kendall.crop.kendallweb.entity.Usuario;
import com.kendall.crop.kendallweb.repository.PagoRepository;
import com.kendall.crop.kendallweb.repository.PedidoRepository;
import com.kendall.crop.kendallweb.repository.UsuarioRepository;
import java.time.OffsetDateTime;
import java.util.List;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class PagoService {

    private final PagoRepository pagoRepository;
    private final PedidoRepository pedidoRepository;
    private final UsuarioRepository usuarioRepository;

    public PagoService(
        PagoRepository pagoRepository,
        PedidoRepository pedidoRepository,
        UsuarioRepository usuarioRepository
    ) {
        this.pagoRepository = pagoRepository;
        this.pedidoRepository = pedidoRepository;
        this.usuarioRepository = usuarioRepository;
    }

    @Transactional
    public PagoResponse registrarPago(CrearPagoRequest request, Authentication authentication) {
        validateRequest(request);
        Usuario usuario = getAuthenticatedUser(authentication);
        Pedido pedido = pedidoRepository.findById(request.pedidoId())
            .orElseThrow(() -> new IllegalArgumentException("Pedido no encontrado."));
        validateAccess(usuario, pedido);

        if (pagoRepository.findByPedido(pedido).isPresent()) {
            throw new IllegalArgumentException("Este pedido ya tiene un pago registrado.");
        }

        Pago pago = new Pago();
        pago.setPedido(pedido);
        pago.setMetodo(request.metodo());
        pago.setMonto(pedido.getTotal());
        pago.setCodigoOperacion(clean(request.codigoOperacion()));

        if (request.metodo() == PagoMetodo.CONTRAENTREGA) {
            pago.setEstado(PagoEstado.PENDIENTE);
        } else {
            pago.setEstado(PagoEstado.PAGADO);
            pago.setPagadoEn(OffsetDateTime.now());
            pedido.setEstado(PedidoEstado.EN_PROCESO);
        }

        Pago saved = pagoRepository.save(pago);
        return toPagoResponse(saved);
    }

    public List<PagoResponse> listarPagos(Authentication authentication) {
        Usuario usuario = getAuthenticatedUser(authentication);
        if (isInternal(usuario)) {
            return pagoRepository.findAll()
                .stream()
                .map(this::toPagoResponse)
                .toList();
        }
        return pagoRepository.findAll()
            .stream()
            .filter(pago -> pago.getPedido().getCliente().getId().equals(usuario.getId()))
            .map(this::toPagoResponse)
            .toList();
    }

    public PagoResponse actualizarEstado(Long pagoId, PagoEstado estado, Authentication authentication) {
        Usuario usuario = getAuthenticatedUser(authentication);
        validateInternalUser(usuario);

        if (estado == null) {
            throw new IllegalArgumentException("El estado de pago es obligatorio.");
        }

        Pago pago = pagoRepository.findById(pagoId)
            .orElseThrow(() -> new IllegalArgumentException("Pago no encontrado."));

        pago.setEstado(estado);
        if (estado == PagoEstado.PAGADO) {
            pago.setPagadoEn(OffsetDateTime.now());
            pago.getPedido().setEstado(PedidoEstado.EN_PROCESO);
        } else if (estado == PagoEstado.REEMBOLSADO) {
            pago.getPedido().setEstado(PedidoEstado.CANCELADO);
        }

        Pago saved = pagoRepository.save(pago);
        return toPagoResponse(saved);
    }

    public PagoResponse obtenerPagoPorPedido(Long pedidoId, Authentication authentication) {
        Usuario usuario = getAuthenticatedUser(authentication);
        Pedido pedido = pedidoRepository.findById(pedidoId)
            .orElseThrow(() -> new IllegalArgumentException("Pedido no encontrado."));
        validateAccess(usuario, pedido);

        Pago pago = pagoRepository.findByPedido(pedido)
            .orElseThrow(() -> new IllegalArgumentException("Pago no encontrado para este pedido."));

        return toPagoResponse(pago);
    }

    private void validateRequest(CrearPagoRequest request) {
        if (request.pedidoId() == null) {
            throw new IllegalArgumentException("El pedidoId es obligatorio.");
        }
        if (request.metodo() == null) {
            throw new IllegalArgumentException("El metodo de pago es obligatorio.");
        }
    }

    private void validateAccess(Usuario usuario, Pedido pedido) {
        boolean owner = pedido.getCliente().getId().equals(usuario.getId());
        boolean internal = isInternal(usuario);
        if (!owner && !internal) {
            throw new IllegalArgumentException("No tienes permiso para acceder a este pago.");
        }
    }

    private void validateInternalUser(Usuario usuario) {
        if (!isInternal(usuario)) {
            throw new IllegalArgumentException("Solo un admin o empleado puede actualizar el estado del pago.");
        }
    }

    private boolean isInternal(Usuario usuario) {
        return "ADMIN".equals(usuario.getRol().getNombre()) || "EMPLEADO".equals(usuario.getRol().getNombre());
    }

    private Usuario getAuthenticatedUser(Authentication authentication) {
        if (authentication == null || authentication.getName() == null) {
            throw new IllegalArgumentException("Usuario no autenticado.");
        }

        return usuarioRepository.findByEmail(authentication.getName())
            .orElseThrow(() -> new IllegalArgumentException("Usuario no encontrado."));
    }

    private PagoResponse toPagoResponse(Pago pago) {
        return new PagoResponse(
            pago.getId(),
            pago.getPedido().getId(),
            pago.getPedido().getCodigo(),
            pago.getMetodo(),
            pago.getEstado(),
            pago.getMonto(),
            pago.getCodigoOperacion(),
            pago.getPagadoEn(),
            pago.getCreadoEn()
        );
    }

    private String clean(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }
}
