package com.kendall.crop.kendallweb.service;

import com.kendall.crop.kendallweb.dto.InventarioResponse;
import com.kendall.crop.kendallweb.entity.Inventario;
import com.kendall.crop.kendallweb.repository.InventarioRepository;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class InventarioService {

    private final InventarioRepository inventarioRepository;

    public InventarioService(InventarioRepository inventarioRepository) {
        this.inventarioRepository = inventarioRepository;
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
}
