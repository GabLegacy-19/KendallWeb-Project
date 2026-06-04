package com.kendall.crop.kendallweb.service;

import com.kendall.crop.kendallweb.dto.CategoriaResponse;
import com.kendall.crop.kendallweb.dto.ProductoResponse;
import com.kendall.crop.kendallweb.entity.Categoria;
import com.kendall.crop.kendallweb.entity.Inventario;
import com.kendall.crop.kendallweb.entity.Producto;
import com.kendall.crop.kendallweb.repository.CategoriaRepository;
import com.kendall.crop.kendallweb.repository.InventarioRepository;
import com.kendall.crop.kendallweb.repository.ProductoRepository;
import java.util.List;
import java.util.Optional;
import org.springframework.stereotype.Service;

@Service
public class CatalogoService {

    private final CategoriaRepository categoriaRepository;
    private final ProductoRepository productoRepository;
    private final InventarioRepository inventarioRepository;

    public CatalogoService(
        CategoriaRepository categoriaRepository,
        ProductoRepository productoRepository,
        InventarioRepository inventarioRepository
    ) {
        this.categoriaRepository = categoriaRepository;
        this.productoRepository = productoRepository;
        this.inventarioRepository = inventarioRepository;
    }

    public List<CategoriaResponse> listarCategorias() {
        return categoriaRepository.findByActivoTrue()
            .stream()
            .map(this::toCategoriaResponse)
            .toList();
    }

    public List<ProductoResponse> listarProductos() {
        return productoRepository.findByActivoTrue()
            .stream()
            .map(this::toProductoResponse)
            .toList();
    }

    public Optional<ProductoResponse> buscarProductoPorId(Long id) {
        return productoRepository.findById(id)
            .filter(producto -> Boolean.TRUE.equals(producto.getActivo()))
            .map(this::toProductoResponse);
    }

    public List<ProductoResponse> buscarProductosPorNombre(String nombre) {
        if (nombre == null || nombre.isBlank()) {
            return listarProductos();
        }

        return productoRepository.findByNombreContainingIgnoreCaseAndActivoTrue(nombre.trim())
            .stream()
            .map(this::toProductoResponse)
            .toList();
    }

    public List<ProductoResponse> listarProductosPorCategoria(Long categoriaId) {
        return categoriaRepository.findById(categoriaId)
            .map(productoRepository::findByCategoriaAndActivoTrue)
            .orElse(List.of())
            .stream()
            .map(this::toProductoResponse)
            .toList();
    }

    private CategoriaResponse toCategoriaResponse(Categoria categoria) {
        return new CategoriaResponse(
            categoria.getId(),
            categoria.getNombre(),
            categoria.getDescripcion(),
            categoria.getActivo()
        );
    }

    private ProductoResponse toProductoResponse(Producto producto) {
        List<Inventario> inventarios = inventarioRepository.findByProducto(producto);
        int stockTotal = inventarios.stream()
            .mapToInt(Inventario::getStockActual)
            .sum();
        boolean bajoStock = inventarios.stream()
            .anyMatch(inventario -> inventario.getStockActual() <= inventario.getStockMinimo());

        return new ProductoResponse(
            producto.getId(),
            producto.getNombre(),
            producto.getMarca(),
            producto.getCategoria().getId(),
            producto.getCategoria().getNombre(),
            producto.getDescripcion(),
            producto.getPresentacion(),
            producto.getUnidad(),
            producto.getPrecio(),
            producto.getPrecioOriginal(),
            producto.getDescuentoPorcentaje(),
            producto.getImagenUrl(),
            producto.getRating(),
            producto.getCantidadResenas(),
            producto.getActivo(),
            stockTotal,
            bajoStock
        );
    }
}
