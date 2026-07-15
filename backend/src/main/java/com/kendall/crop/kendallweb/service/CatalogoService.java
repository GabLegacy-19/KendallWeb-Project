package com.kendall.crop.kendallweb.service;

import com.kendall.crop.kendallweb.dto.ActualizarProductoRequest;
import com.kendall.crop.kendallweb.dto.CategoriaResponse;
import com.kendall.crop.kendallweb.dto.CrearProductoRequest;
import com.kendall.crop.kendallweb.dto.ProductoResponse;
import com.kendall.crop.kendallweb.entity.Almacen;
import com.kendall.crop.kendallweb.entity.Categoria;
import com.kendall.crop.kendallweb.entity.Inventario;
import com.kendall.crop.kendallweb.entity.Producto;
import com.kendall.crop.kendallweb.repository.AlmacenRepository;
import com.kendall.crop.kendallweb.repository.CategoriaRepository;
import com.kendall.crop.kendallweb.repository.InventarioRepository;
import com.kendall.crop.kendallweb.repository.ProductoRepository;
import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;
import org.springframework.stereotype.Service;

@Service
public class CatalogoService {

    private final CategoriaRepository categoriaRepository;
    private final ProductoRepository productoRepository;
    private final InventarioRepository inventarioRepository;
    private final AlmacenRepository almacenRepository;

    public CatalogoService(
        CategoriaRepository categoriaRepository,
        ProductoRepository productoRepository,
        InventarioRepository inventarioRepository,
        AlmacenRepository almacenRepository
    ) {
        this.categoriaRepository = categoriaRepository;
        this.productoRepository = productoRepository;
        this.inventarioRepository = inventarioRepository;
        this.almacenRepository = almacenRepository;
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

    public ProductoResponse crearProducto(CrearProductoRequest request) {
        validateProductoRequest(request);

        Categoria categoria = categoriaRepository.findById(request.categoriaId())
            .orElseThrow(() -> new IllegalArgumentException("La categoria indicada no existe."));

        Producto producto = new Producto();
        producto.setCategoria(categoria);
        producto.setNombre(clean(request.nombre()));
        producto.setMarca(clean(request.marca()));
        producto.setDescripcion(clean(request.descripcion()));
        producto.setPresentacion(clean(request.presentacion()));
        producto.setUnidad(clean(request.unidad()));
        producto.setPrecio(request.precio());
        producto.setPrecioOriginal(request.precioOriginal());
        producto.setDescuentoPorcentaje(request.descuentoPorcentaje());
        producto.setImagenUrl(clean(request.imagenUrl()));
        producto.setActivo(request.activo() == null ? true : request.activo());

        Producto saved = productoRepository.save(producto);
        if (request.stock() != null) {
            if (request.stock() < 0) {
                throw new IllegalArgumentException("El stock no puede ser negativo.");
            }
            if (request.stock() > 0) {
                crearInventarioInicial(saved, request.stock());
            }
        }

        return toProductoResponse(saved);
    }

    public ProductoResponse actualizarProducto(Long id, ActualizarProductoRequest request) {
        Producto producto = productoRepository.findById(id)
            .orElseThrow(() -> new IllegalArgumentException("Producto no encontrado."));

        if (request.categoriaId() != null) {
            Categoria categoria = categoriaRepository.findById(request.categoriaId())
                .orElseThrow(() -> new IllegalArgumentException("La categoria indicada no existe."));
            producto.setCategoria(categoria);
        }
        if (request.nombre() != null) {
            producto.setNombre(clean(request.nombre()));
        }
        if (request.marca() != null) {
            producto.setMarca(clean(request.marca()));
        }
        if (request.descripcion() != null) {
            producto.setDescripcion(clean(request.descripcion()));
        }
        if (request.presentacion() != null) {
            producto.setPresentacion(clean(request.presentacion()));
        }
        if (request.unidad() != null) {
            producto.setUnidad(clean(request.unidad()));
        }
        if (request.precio() != null) {
            if (request.precio().compareTo(BigDecimal.ZERO) < 0) {
                throw new IllegalArgumentException("El precio no puede ser negativo.");
            }
            producto.setPrecio(request.precio());
        }
        if (request.precioOriginal() != null) {
            producto.setPrecioOriginal(request.precioOriginal());
        }
        if (request.descuentoPorcentaje() != null) {
            producto.setDescuentoPorcentaje(request.descuentoPorcentaje());
        }
        if (request.imagenUrl() != null) {
            producto.setImagenUrl(clean(request.imagenUrl()));
        }
        if (request.activo() != null) {
            producto.setActivo(request.activo());
        }
        if (request.stock() != null) {
            if (request.stock() < 0) {
                throw new IllegalArgumentException("El stock no puede ser negativo.");
            }
            actualizarStockProducto(producto, request.stock());
        }

        Producto saved = productoRepository.save(producto);
        return toProductoResponse(saved);
    }

    public void eliminarProducto(Long id) {
        Producto producto = productoRepository.findById(id)
            .orElseThrow(() -> new IllegalArgumentException("Producto no encontrado."));

        producto.setActivo(false);
        productoRepository.save(producto);
    }

    private void validateProductoRequest(CrearProductoRequest request) {
        if (request.categoriaId() == null) {
            throw new IllegalArgumentException("La categoria es obligatoria.");
        }
        if (request.nombre() == null || request.nombre().isBlank()) {
            throw new IllegalArgumentException("El nombre del producto es obligatorio.");
        }
        if (request.unidad() == null || request.unidad().isBlank()) {
            throw new IllegalArgumentException("La unidad es obligatoria.");
        }
        if (request.precio() == null || request.precio().compareTo(BigDecimal.ZERO) < 0) {
            throw new IllegalArgumentException("El precio debe ser mayor o igual a cero.");
        }
    }

    private String clean(String value) {
        if (value == null) {
            return null;
        }
        return value.trim();
    }

    private void crearInventarioInicial(Producto producto, Integer stock) {
        actualizarStockProducto(producto, stock);
    }

    private void actualizarStockProducto(Producto producto, Integer stock) {
        Almacen almacen = almacenRepository.findByActivoTrue()
            .stream()
            .findFirst()
            .orElseThrow(() -> new IllegalArgumentException("No hay almacenes activos para asignar stock."));

        Inventario inventario = inventarioRepository.findByProductoAndAlmacen(producto, almacen)
            .orElseGet(() -> {
                Inventario nuevo = new Inventario();
                nuevo.setProducto(producto);
                nuevo.setAlmacen(almacen);
                nuevo.setStockMinimo(0);
                return nuevo;
            });

        inventario.setStockActual(stock);
        inventarioRepository.save(inventario);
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
