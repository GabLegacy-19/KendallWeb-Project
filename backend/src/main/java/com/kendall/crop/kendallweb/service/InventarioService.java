package com.kendall.crop.kendallweb.service;

import com.kendall.crop.kendallweb.dto.CrearMovimientoInventarioRequest;
import com.kendall.crop.kendallweb.dto.InventarioResponse;
import com.kendall.crop.kendallweb.entity.Inventario;
import com.kendall.crop.kendallweb.entity.MovimientoInventario;
import com.kendall.crop.kendallweb.entity.MovimientoTipo;
import com.kendall.crop.kendallweb.entity.Usuario;
import com.kendall.crop.kendallweb.repository.InventarioRepository;
import com.kendall.crop.kendallweb.repository.MovimientoInventarioRepository;
import com.kendall.crop.kendallweb.repository.UsuarioRepository;
import java.time.OffsetDateTime;
import java.util.List;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;

@Service
public class InventarioService {

    private final InventarioRepository inventarioRepository;
    private final MovimientoInventarioRepository movimientoInventarioRepository;
    private final UsuarioRepository usuarioRepository;

    public InventarioService(
        InventarioRepository inventarioRepository,
        MovimientoInventarioRepository movimientoInventarioRepository,
        UsuarioRepository usuarioRepository
    ) {
        this.inventarioRepository = inventarioRepository;
        this.movimientoInventarioRepository = movimientoInventarioRepository;
        this.usuarioRepository = usuarioRepository;
    }

    public List<InventarioResponse> listarInventarios() {
        return inventarioRepository.findAll()
            .stream()
            .map(this::toInventarioResponse)
            .toList();
    }

    public List<InventarioResponse> listarInventariosBajoStock() {
        return inventarioRepository.findInventariosBajoStock()
            .stream()
            .map(this::toInventarioResponse)
            .toList();
    }

    private InventarioResponse toInventarioResponse(Inventario inventario) {
        return new InventarioResponse(
            inventario.getId(),
            inventario.getProducto().getId(),
            inventario.getProducto().getNombre(),
            inventario.getAlmacen().getId(),
            inventario.getAlmacen().getNombre(),
            inventario.getAlmacen().getZona().getId(),
            inventario.getAlmacen().getZona().getNombre(),
            inventario.getStockActual(),
            inventario.getStockMinimo(),
            inventario.getStockActual() <= inventario.getStockMinimo(),
            inventario.getActualizadoEn()
        );
    }

    public InventarioResponse reposicionarInventario(
        Long inventarioId,
        CrearMovimientoInventarioRequest request,
        Authentication authentication
    ) {
        if (request == null || request.cantidad() == null || request.cantidad() <= 0) {
            throw new IllegalArgumentException("La cantidad de reposición debe ser mayor que cero");
        }

        Inventario inventario = inventarioRepository.findById(inventarioId)
            .orElseThrow(() -> new IllegalArgumentException("Inventario no encontrado"));

        Usuario usuario = usuarioRepository.findByEmail(authentication.getName())
            .orElseThrow(() -> new IllegalArgumentException("Usuario autenticado no encontrado"));

        inventario.setStockActual(inventario.getStockActual() + request.cantidad());
        Inventario actualizado = inventarioRepository.save(inventario);

        MovimientoInventario movimiento = new MovimientoInventario();
        movimiento.setInventario(actualizado);
        movimiento.setUsuario(usuario);
        movimiento.setTipo(MovimientoTipo.ENTRADA);
        movimiento.setCantidad(request.cantidad());
        movimiento.setMotivo(request.motivo());
        movimiento.setReferencia(request.referencia());
        movimientoInventarioRepository.save(movimiento);

        return toInventarioResponse(actualizado);
    }
}
