package com.kendall.crop.kendallweb.service;

import com.kendall.crop.kendallweb.dto.CrearPedidoItemRequest;
import com.kendall.crop.kendallweb.dto.CrearPedidoRequest;
import com.kendall.crop.kendallweb.dto.ActualizarPedidoEstadoRequest;
import com.kendall.crop.kendallweb.dto.CrearSeguimientoPedidoRequest;
import com.kendall.crop.kendallweb.dto.PedidoDetalleResponse;
import com.kendall.crop.kendallweb.dto.PedidoResponse;
import com.kendall.crop.kendallweb.dto.SeguimientoPedidoResponse;
import com.kendall.crop.kendallweb.entity.Pedido;
import com.kendall.crop.kendallweb.entity.PedidoDetalle;
import com.kendall.crop.kendallweb.entity.PedidoEstado;
import com.kendall.crop.kendallweb.entity.Producto;
import com.kendall.crop.kendallweb.entity.SeguimientoPedido;
import com.kendall.crop.kendallweb.entity.Usuario;
import com.kendall.crop.kendallweb.entity.Zona;
import com.kendall.crop.kendallweb.repository.PedidoDetalleRepository;
import com.kendall.crop.kendallweb.repository.PedidoRepository;
import com.kendall.crop.kendallweb.repository.ProductoRepository;
import com.kendall.crop.kendallweb.repository.SeguimientoPedidoRepository;
import com.kendall.crop.kendallweb.repository.UsuarioRepository;
import com.kendall.crop.kendallweb.repository.ZonaRepository;
import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class PedidoService {

    private static final BigDecimal COSTO_ENVIO = new BigDecimal("12.00");

    private final PedidoRepository pedidoRepository;
    private final PedidoDetalleRepository pedidoDetalleRepository;
    private final SeguimientoPedidoRepository seguimientoPedidoRepository;
    private final ProductoRepository productoRepository;
    private final UsuarioRepository usuarioRepository;
    private final ZonaRepository zonaRepository;

    public PedidoService(
        PedidoRepository pedidoRepository,
        PedidoDetalleRepository pedidoDetalleRepository,
        SeguimientoPedidoRepository seguimientoPedidoRepository,
        ProductoRepository productoRepository,
        UsuarioRepository usuarioRepository,
        ZonaRepository zonaRepository
    ) {
        this.pedidoRepository = pedidoRepository;
        this.pedidoDetalleRepository = pedidoDetalleRepository;
        this.seguimientoPedidoRepository = seguimientoPedidoRepository;
        this.productoRepository = productoRepository;
        this.usuarioRepository = usuarioRepository;
        this.zonaRepository = zonaRepository;
    }

    @Transactional
    public PedidoResponse crearPedido(CrearPedidoRequest request, Authentication authentication) {
        Usuario cliente = getAuthenticatedUser(authentication);
        validateCreateRequest(request);

        Zona zona = resolveZona(request, cliente);
        Pedido pedido = new Pedido();
        pedido.setCodigo(generarCodigo());
        pedido.setCliente(cliente);
        pedido.setZona(zona);
        pedido.setDireccionEntrega(request.direccionEntrega().trim());
        pedido.setEstado(PedidoEstado.PENDIENTE);

        List<PedidoDetalle> detalles = request.items()
            .stream()
            .map(item -> buildDetalle(pedido, item))
            .toList();

        BigDecimal subtotal = detalles.stream()
            .map(PedidoDetalle::getSubtotal)
            .reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal costoEnvio = subtotal.compareTo(BigDecimal.ZERO) > 0 ? COSTO_ENVIO : BigDecimal.ZERO;

        pedido.setSubtotal(subtotal);
        pedido.setCostoEnvio(costoEnvio);
        pedido.setTotal(subtotal.add(costoEnvio));

        Pedido savedPedido = pedidoRepository.save(pedido);
        detalles.forEach(detalle -> detalle.setPedido(savedPedido));
        pedidoDetalleRepository.saveAll(detalles);
        seguimientoPedidoRepository.save(buildSeguimientoInicial(savedPedido));

        return toPedidoResponse(savedPedido);
    }

    public List<PedidoResponse> listarMisPedidos(Authentication authentication) {
        Usuario cliente = getAuthenticatedUser(authentication);
        return pedidoRepository.findByClienteOrderByCreadoEnDesc(cliente)
            .stream()
            .map(this::toPedidoResponse)
            .toList();
    }

    public PedidoResponse obtenerPedido(Long id, Authentication authentication) {
        Usuario usuario = getAuthenticatedUser(authentication);
        Pedido pedido = pedidoRepository.findById(id)
            .orElseThrow(() -> new IllegalArgumentException("Pedido no encontrado."));

        boolean owner = pedido.getCliente().getId().equals(usuario.getId());
        boolean internal = "ADMIN".equals(usuario.getRol().getNombre()) || "EMPLEADO".equals(usuario.getRol().getNombre());
        if (!owner && !internal) {
            throw new IllegalArgumentException("No tienes permiso para ver este pedido.");
        }

        return toPedidoResponse(pedido);
    }

    public List<PedidoResponse> listarPedidosPorCliente(Long clienteId) {
        Usuario cliente = usuarioRepository.findById(clienteId)
            .orElseThrow(() -> new IllegalArgumentException("Cliente no encontrado."));

        return pedidoRepository.findByClienteOrderByCreadoEnDesc(cliente)
            .stream()
            .map(this::toPedidoResponse)
            .toList();
    }

    @Transactional
    public PedidoResponse actualizarEstado(
        Long id,
        ActualizarPedidoEstadoRequest request,
        Authentication authentication
    ) {
        Usuario usuario = getAuthenticatedUser(authentication);
        validateInternalUser(usuario);

        if (request.estado() == null) {
            throw new IllegalArgumentException("El estado es obligatorio.");
        }

        Pedido pedido = pedidoRepository.findById(id)
            .orElseThrow(() -> new IllegalArgumentException("Pedido no encontrado."));
        pedido.setEstado(request.estado());

        SeguimientoPedido seguimiento = new SeguimientoPedido();
        seguimiento.setPedido(pedido);
        seguimiento.setTitulo(tituloPorEstado(request.estado()));
        seguimiento.setDescripcion(request.descripcion() == null || request.descripcion().isBlank()
            ? descripcionPorEstado(request.estado())
            : request.descripcion().trim());
        seguimiento.setEstado(request.estado().name());
        seguimiento.setCompletado(true);
        seguimientoPedidoRepository.save(seguimiento);

        return toPedidoResponse(pedido);
    }

    @Transactional
    public PedidoResponse agregarSeguimiento(
        Long id,
        CrearSeguimientoPedidoRequest request,
        Authentication authentication
    ) {
        Usuario usuario = getAuthenticatedUser(authentication);
        validateInternalUser(usuario);

        if (request.titulo() == null || request.titulo().isBlank()) {
            throw new IllegalArgumentException("El titulo es obligatorio.");
        }
        if (request.estado() == null || request.estado().isBlank()) {
            throw new IllegalArgumentException("El estado es obligatorio.");
        }

        Pedido pedido = pedidoRepository.findById(id)
            .orElseThrow(() -> new IllegalArgumentException("Pedido no encontrado."));

        SeguimientoPedido seguimiento = new SeguimientoPedido();
        seguimiento.setPedido(pedido);
        seguimiento.setTitulo(request.titulo().trim());
        seguimiento.setDescripcion(request.descripcion() == null ? null : request.descripcion().trim());
        seguimiento.setEstado(request.estado().trim());
        seguimiento.setCompletado(Boolean.TRUE.equals(request.completado()));
        seguimientoPedidoRepository.save(seguimiento);

        return toPedidoResponse(pedido);
    }

    private PedidoDetalle buildDetalle(Pedido pedido, CrearPedidoItemRequest item) {
        if (item.productoId() == null || item.cantidad() == null || item.cantidad() <= 0) {
            throw new IllegalArgumentException("Cada item debe incluir productoId y cantidad mayor a cero.");
        }

        Producto producto = productoRepository.findById(item.productoId())
            .filter(found -> Boolean.TRUE.equals(found.getActivo()))
            .orElseThrow(() -> new IllegalArgumentException("Producto no encontrado o inactivo: " + item.productoId()));

        PedidoDetalle detalle = new PedidoDetalle();
        detalle.setPedido(pedido);
        detalle.setProducto(producto);
        detalle.setCantidad(item.cantidad());
        detalle.setPrecioUnitario(producto.getPrecio());
        detalle.setSubtotal(producto.getPrecio().multiply(BigDecimal.valueOf(item.cantidad())));
        return detalle;
    }

    private SeguimientoPedido buildSeguimientoInicial(Pedido pedido) {
        SeguimientoPedido seguimiento = new SeguimientoPedido();
        seguimiento.setPedido(pedido);
        seguimiento.setTitulo("Pedido confirmado");
        seguimiento.setDescripcion("Tu orden fue registrada correctamente.");
        seguimiento.setEstado(PedidoEstado.PENDIENTE.name());
        seguimiento.setCompletado(true);
        return seguimiento;
    }

    private PedidoResponse toPedidoResponse(Pedido pedido) {
        List<PedidoDetalleResponse> detalles = pedidoDetalleRepository.findByPedido(pedido)
            .stream()
            .map(this::toDetalleResponse)
            .toList();

        List<SeguimientoPedidoResponse> seguimiento = seguimientoPedidoRepository.findByPedidoOrderByCreadoEnAsc(pedido)
            .stream()
            .map(this::toSeguimientoResponse)
            .toList();

        return new PedidoResponse(
            pedido.getId(),
            pedido.getCodigo(),
            pedido.getCliente().getId(),
            pedido.getCliente().getNombres() + " " + safe(pedido.getCliente().getApellidos()),
            pedido.getZona() != null ? pedido.getZona().getId() : null,
            pedido.getZona() != null ? pedido.getZona().getNombre() : null,
            pedido.getDireccionEntrega(),
            pedido.getSubtotal(),
            pedido.getCostoEnvio(),
            pedido.getTotal(),
            pedido.getEstado(),
            pedido.getCreadoEn(),
            pedido.getActualizadoEn(),
            detalles,
            seguimiento
        );
    }

    private PedidoDetalleResponse toDetalleResponse(PedidoDetalle detalle) {
        return new PedidoDetalleResponse(
            detalle.getId(),
            detalle.getProducto().getId(),
            detalle.getProducto().getNombre(),
            detalle.getCantidad(),
            detalle.getPrecioUnitario(),
            detalle.getSubtotal()
        );
    }

    private SeguimientoPedidoResponse toSeguimientoResponse(SeguimientoPedido seguimiento) {
        return new SeguimientoPedidoResponse(
            seguimiento.getId(),
            seguimiento.getTitulo(),
            seguimiento.getDescripcion(),
            seguimiento.getEstado(),
            seguimiento.getCompletado(),
            seguimiento.getCreadoEn()
        );
    }

    private void validateCreateRequest(CrearPedidoRequest request) {
        if (request.direccionEntrega() == null || request.direccionEntrega().isBlank()) {
            throw new IllegalArgumentException("La direccion de entrega es obligatoria.");
        }
        if (request.items() == null || request.items().isEmpty()) {
            throw new IllegalArgumentException("El pedido debe tener al menos un producto.");
        }
    }

    private Zona resolveZona(CrearPedidoRequest request, Usuario cliente) {
        if (request.zonaId() != null) {
            return zonaRepository.findById(request.zonaId())
                .orElseThrow(() -> new IllegalArgumentException("La zona indicada no existe."));
        }
        return cliente.getZona();
    }

    private Usuario getAuthenticatedUser(Authentication authentication) {
        if (authentication == null || authentication.getName() == null) {
            throw new IllegalArgumentException("Usuario no autenticado.");
        }

        return usuarioRepository.findByEmail(authentication.getName())
            .orElseThrow(() -> new IllegalArgumentException("Usuario no encontrado."));
    }

    private void validateInternalUser(Usuario usuario) {
        boolean internal = "ADMIN".equals(usuario.getRol().getNombre()) || "EMPLEADO".equals(usuario.getRol().getNombre());
        if (!internal) {
            throw new IllegalArgumentException("Solo un admin o empleado puede actualizar el seguimiento.");
        }
    }

    private String generarCodigo() {
        String timestamp = OffsetDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMddHHmmss"));
        return "KD-" + timestamp;
    }

    private String tituloPorEstado(PedidoEstado estado) {
        return switch (estado) {
            case PENDIENTE -> "Pedido pendiente";
            case EN_PROCESO -> "Pedido en proceso";
            case DESPACHADO -> "Pedido despachado";
            case EN_RUTA -> "Pedido en ruta";
            case ENTREGADO -> "Pedido entregado";
            case CANCELADO -> "Pedido cancelado";
        };
    }

    private String descripcionPorEstado(PedidoEstado estado) {
        return switch (estado) {
            case PENDIENTE -> "El pedido esta pendiente de validacion.";
            case EN_PROCESO -> "El pedido esta siendo preparado.";
            case DESPACHADO -> "El pedido salio del almacen.";
            case EN_RUTA -> "El pedido esta camino a la direccion de entrega.";
            case ENTREGADO -> "El pedido fue entregado al cliente.";
            case CANCELADO -> "El pedido fue cancelado.";
        };
    }

    private String safe(String value) {
        return value == null ? "" : value;
    }
}
