package com.kendall.crop.kendallweb.service;

import com.kendall.crop.kendallweb.dto.CrearPedidoItemRequest;
import com.kendall.crop.kendallweb.dto.CrearPedidoRequest;
import com.kendall.crop.kendallweb.dto.ActualizarPedidoEstadoRequest;
import com.kendall.crop.kendallweb.dto.CrearSeguimientoPedidoRequest;
import com.kendall.crop.kendallweb.dto.PedidoDetalleResponse;
import com.kendall.crop.kendallweb.dto.PedidoResponse;
import com.kendall.crop.kendallweb.dto.SeguimientoPedidoResponse;
import com.kendall.crop.kendallweb.dto.SolicitudCancelacionRequest;
import com.kendall.crop.kendallweb.entity.Pedido;
import com.kendall.crop.kendallweb.entity.PedidoDetalle;
import com.kendall.crop.kendallweb.entity.PedidoEstado;
import com.kendall.crop.kendallweb.entity.PagoEstado;
import com.kendall.crop.kendallweb.entity.Producto;
import com.kendall.crop.kendallweb.entity.Inventario;
import com.kendall.crop.kendallweb.entity.SeguimientoPedido;
import com.kendall.crop.kendallweb.entity.Usuario;
import com.kendall.crop.kendallweb.entity.Zona;
import com.kendall.crop.kendallweb.repository.InventarioRepository;
import com.kendall.crop.kendallweb.repository.PagoRepository;
import com.kendall.crop.kendallweb.repository.PedidoDetalleRepository;
import com.kendall.crop.kendallweb.repository.PedidoRepository;
import com.kendall.crop.kendallweb.repository.ProductoRepository;
import com.kendall.crop.kendallweb.repository.SeguimientoPedidoRepository;
import com.kendall.crop.kendallweb.repository.UsuarioRepository;
import com.kendall.crop.kendallweb.repository.ZonaRepository;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Comparator;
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
    private final InventarioRepository inventarioRepository;
    private final PagoRepository pagoRepository;
    private final UsuarioRepository usuarioRepository;
    private final ZonaRepository zonaRepository;

    public PedidoService(
        PedidoRepository pedidoRepository,
        PedidoDetalleRepository pedidoDetalleRepository,
        SeguimientoPedidoRepository seguimientoPedidoRepository,
        ProductoRepository productoRepository,
        InventarioRepository inventarioRepository,
        PagoRepository pagoRepository,
        UsuarioRepository usuarioRepository,
        ZonaRepository zonaRepository
    ) {
        this.pedidoRepository = pedidoRepository;
        this.pedidoDetalleRepository = pedidoDetalleRepository;
        this.seguimientoPedidoRepository = seguimientoPedidoRepository;
        this.productoRepository = productoRepository;
        this.inventarioRepository = inventarioRepository;
        this.pagoRepository = pagoRepository;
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
        pedido.setEmpleado(resolveEmpleado(zona));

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
        if (savedPedido.getEmpleado() != null) {
            seguimientoPedidoRepository.save(buildSeguimientoAsignacion(savedPedido));
        }

        return toPedidoResponse(savedPedido);
    }

    public List<PedidoResponse> listarMisPedidos(Authentication authentication) {
        Usuario cliente = getAuthenticatedUser(authentication);
        return pedidoRepository.findByClienteOrderByCreadoEnDesc(cliente)
            .stream()
            .map(this::toPedidoResponse)
            .toList();
    }

    public List<PedidoResponse> listarPedidosAsignados(Authentication authentication) {
        Usuario usuario = getAuthenticatedUser(authentication);
        if ("ADMIN".equals(usuario.getRol().getNombre())) {
            return pedidoRepository.findAll()
                .stream()
                .sorted((a, b) -> b.getCreadoEn().compareTo(a.getCreadoEn()))
                .map(this::toPedidoResponse)
                .toList();
        }
        if (isEmployee(usuario)) {
            return pedidoRepository.findByEmpleadoOrderByCreadoEnDesc(usuario)
                .stream()
                .map(this::toPedidoResponse)
                .toList();
        }
        throw new IllegalArgumentException("Solo empleados y administradores pueden ver pedidos asignados.");
    }

    public List<PedidoResponse> listarPedidosDelDia(Authentication authentication) {
        Usuario usuario = getAuthenticatedUser(authentication);
        LocalDate hoy = OffsetDateTime.now().toLocalDate();

        if ("ADMIN".equals(usuario.getRol().getNombre())) {
            return pedidoRepository.findAll()
                .stream()
                .filter(pedido -> pedido.getCreadoEn().toLocalDate().equals(hoy))
                .sorted((a, b) -> b.getCreadoEn().compareTo(a.getCreadoEn()))
                .map(this::toPedidoResponse)
                .toList();
        }
        if (isEmployee(usuario)) {
            return pedidoRepository.findByEmpleadoOrderByCreadoEnDesc(usuario)
                .stream()
                .filter(pedido -> pedido.getCreadoEn().toLocalDate().equals(hoy))
                .map(this::toPedidoResponse)
                .toList();
        }
        throw new IllegalArgumentException("Solo empleados y administradores pueden ver las ventas del dia.");
    }

    public List<PedidoResponse> listarPedidosPorEstado(PedidoEstado estado, Authentication authentication) {
        Usuario usuario = getAuthenticatedUser(authentication);
        if (!isInternal(usuario)) {
            throw new IllegalArgumentException("Solo admin o empleado pueden filtrar pedidos por estado.");
        }

        return pedidoRepository.findByEstadoOrderByCreadoEnDesc(estado)
            .stream()
            .filter(pedido -> "ADMIN".equals(usuario.getRol().getNombre())
                || pedido.getEmpleado() != null && pedido.getEmpleado().getId().equals(usuario.getId()))
            .map(this::toPedidoResponse)
            .toList();
    }

    @Transactional
    public PedidoResponse solicitarCancelacion(
        Long id,
        SolicitudCancelacionRequest request,
        Authentication authentication
    ) {
        Usuario cliente = getAuthenticatedUser(authentication);
        Pedido pedido = pedidoRepository.findById(id)
            .orElseThrow(() -> new IllegalArgumentException("Pedido no encontrado."));

        if (!pedido.getCliente().getId().equals(cliente.getId())) {
            throw new IllegalArgumentException("Solo el cliente puede solicitar la cancelacion.");
        }
        if (pedido.getEstado() == PedidoEstado.CANCELADO || pedido.getEstado() == PedidoEstado.ENTREGADO) {
            throw new IllegalArgumentException("No se puede solicitar cancelacion para este pedido.");
        }
        if (pedido.getEstado() == PedidoEstado.SOLICITUD_CANCELACION) {
            throw new IllegalArgumentException("Ya existe una solicitud de cancelacion para este pedido.");
        }

        pedido.setEstado(PedidoEstado.SOLICITUD_CANCELACION);
        seguimientoPedidoRepository.save(buildSeguimientoSolicitudCancelacion(pedido, request.motivo()));
        return toPedidoResponse(pedido);
    }

    private SeguimientoPedido buildSeguimientoSolicitudCancelacion(Pedido pedido, String motivo) {
        SeguimientoPedido seguimiento = new SeguimientoPedido();
        seguimiento.setPedido(pedido);
        seguimiento.setTitulo("Solicitud de cancelacion");
        seguimiento.setDescripcion(motivo == null || motivo.isBlank()
            ? "El cliente solicito cancelar el pedido."
            : motivo.trim());
        seguimiento.setEstado(PedidoEstado.SOLICITUD_CANCELACION.name());
        seguimiento.setCompletado(false);
        return seguimiento;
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
        boolean pagoReembolsado = reembolsarPagoSiCorresponde(pedido, request.estado());

        SeguimientoPedido seguimiento = new SeguimientoPedido();
        seguimiento.setPedido(pedido);
        seguimiento.setTitulo(tituloPorEstado(request.estado()));
        seguimiento.setDescripcion(descripcionSeguimiento(request, pagoReembolsado));
        seguimiento.setEstado(request.estado().name());
        seguimiento.setCompletado(true);
        seguimientoPedidoRepository.save(seguimiento);

        return toPedidoResponse(pedido);
    }

    private boolean reembolsarPagoSiCorresponde(Pedido pedido, PedidoEstado estado) {
        if (estado != PedidoEstado.CANCELADO) {
            return false;
        }

        return pagoRepository.findByPedido(pedido)
            .filter(pago -> pago.getEstado() == PagoEstado.PAGADO)
            .map(pago -> {
                pago.setEstado(PagoEstado.REEMBOLSADO);
                pagoRepository.save(pago);
                return true;
            })
            .orElse(false);
    }

    private String descripcionSeguimiento(ActualizarPedidoEstadoRequest request, boolean pagoReembolsado) {
        String descripcion = request.descripcion() == null || request.descripcion().isBlank()
            ? descripcionPorEstado(request.estado())
            : request.descripcion().trim();

        if (pagoReembolsado) {
            return descripcion + " El pago fue marcado como reembolsado.";
        }
        return descripcion;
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

        Inventario inventario = buscarInventarioDisponible(producto, pedido.getZona(), item.cantidad());
        inventario.setStockActual(inventario.getStockActual() - item.cantidad());
        inventarioRepository.save(inventario);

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

    private SeguimientoPedido buildSeguimientoAsignacion(Pedido pedido) {
        SeguimientoPedido seguimiento = new SeguimientoPedido();
        seguimiento.setPedido(pedido);
        seguimiento.setTitulo("Empleado asignado");
        seguimiento.setDescripcion("El pedido fue asignado al empleado encargado de entregas.");
        seguimiento.setEstado("ASIGNADO");
        seguimiento.setCompletado(true);
        return seguimiento;
    }

    private Inventario buscarInventarioDisponible(Producto producto, Zona zona, Integer cantidad) {
        List<Inventario> inventarios = inventarioRepository.findByProducto(producto);

        if (zona != null) {
            return inventarios.stream()
                .filter(inv -> inv.getAlmacen().getZona() != null)
                .filter(inv -> inv.getAlmacen().getZona().getId().equals(zona.getId()))
                .filter(inv -> inv.getStockActual() >= cantidad)
                .min(Comparator.comparingInt(Inventario::getStockActual))
                .orElseGet(() -> inventarios.stream()
                    .filter(inv -> inv.getStockActual() >= cantidad)
                    .min(Comparator.comparingInt(Inventario::getStockActual))
                    .orElseThrow(() -> new IllegalArgumentException("No hay stock suficiente para el producto: " + producto.getNombre())));
        }

        return inventarios.stream()
            .filter(inv -> inv.getStockActual() >= cantidad)
            .min(Comparator.comparingInt(Inventario::getStockActual))
            .orElseThrow(() -> new IllegalArgumentException("No hay stock suficiente para el producto: " + producto.getNombre()));
    }

    private Usuario resolveEmpleado(Zona zona) {
        if (zona == null) {
            return null;
        }
        return usuarioRepository.findByRol_NombreAndZona("EMPLEADO", zona)
            .stream()
            .findFirst()
            .orElse(null);
    }

    private boolean isEmployee(Usuario usuario) {
        return usuario != null && "EMPLEADO".equals(usuario.getRol().getNombre());
    }

    private boolean isInternal(Usuario usuario) {
        return usuario != null && ("EMPLEADO".equals(usuario.getRol().getNombre()) || "ADMIN".equals(usuario.getRol().getNombre()));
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
            pedido.getEmpleado() != null ? pedido.getEmpleado().getId() : null,
            pedido.getEmpleado() != null ? pedido.getEmpleado().getNombres() + " " + safe(pedido.getEmpleado().getApellidos()) : null,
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
            case SOLICITUD_CANCELACION -> "Solicitud de cancelación";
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
            case SOLICITUD_CANCELACION -> "El pedido tiene una solicitud de cancelacion pendiente.";
            case CANCELADO -> "El pedido fue cancelado.";
        };
    }

    private String safe(String value) {
        return value == null ? "" : value;
    }
}
