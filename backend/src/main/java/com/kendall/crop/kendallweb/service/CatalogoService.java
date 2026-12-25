package com.kendall.crop.kendallweb.service;

import com.kendall.crop.kendallweb.dto.ActualizarProductoRequest;
import com.kendall.crop.kendallweb.dto.CategoriaResponse;
import com.kendall.crop.kendallweb.dto.CrearProductoRequest;
import com.kendall.crop.kendallweb.dto.ProductoResponse;
import com.kendall.crop.kendallweb.entity.Almacen;
import com.kendall.crop.kendallweb.entity.Categoria;
import com.kendall.crop.kendallweb.entity.Inventario;
import com.kendall.crop.kendallweb.entity.Producto;
import com.kendall.crop.kendallweb.entity.Usuario;
import com.kendall.crop.kendallweb.entity.Zona;
import com.kendall.crop.kendallweb.repository.AlmacenRepository;
import com.kendall.crop.kendallweb.repository.CategoriaRepository;
import com.kendall.crop.kendallweb.repository.InventarioRepository;
import com.kendall.crop.kendallweb.repository.ProductoRepository;
import com.kendall.crop.kendallweb.repository.UsuarioRepository;
import com.kendall.crop.kendallweb.repository.ZonaRepository;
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
    private final ZonaRepository zonaRepository;
    private final UsuarioRepository usuarioRepository;

    public CatalogoService(
        CategoriaRepository categoriaRepository,
        ProductoRepository productoRepository,
        InventarioRepository inventarioRepository,
        AlmacenRepository almacenRepository,
        ZonaRepository zonaRepository,
        UsuarioRepository usuarioRepository
    ) {
        this.categoriaRepository = categoriaRepository;
        this.productoRepository = productoRepository;
        this.inventarioRepository = inventarioRepository;
        this.almacenRepository = almacenRepository;
        this.zonaRepository = zonaRepository;
        this.usuarioRepository = usuarioRepository;
    }

    public List<CategoriaResponse> listarCategorias() {
        return categoriaRepository.findByActivoTrue()
            .stream()
            .map(this::toCategoriaResponse)
            .toList();
    }

    public List<ProductoResponse> listarProductos(org.springframework.security.core.Authentication authentication) {
        List<Producto> productos = productoRepository.findByActivoTrue();
        if (authentication == null || authentication.getName() == null) {
            return productos.stream().map(this::toProductoResponse).toList();
        }

        Usuario usuario = usuarioRepository.findByEmail(authentication.getName()).orElse(null);
        if (usuario == null || usuario.getZona() == null || isAdminOrEmployee(usuario)) {
            return productos.stream().map(this::toProductoResponse).toList();
        }

        return productos.stream()
            .filter(producto -> productoDisponibleEnZona(producto, usuario.getZona()))
            .map(this::toProductoResponse)
            .toList();
    }

    public Optional<ProductoResponse> buscarProductoPorId(Long id) {
        return productoRepository.findById(id)
            .filter(producto -> Boolean.TRUE.equals(producto.getActivo()))
            .map(this::toProductoResponse);
    }

    public List<ProductoResponse> buscarProductosPorNombre(String nombre, org.springframework.security.core.Authentication authentication) {
        if (nombre == null || nombre.isBlank()) {
            return listarProductos(authentication);
        }

        List<Producto> productos = productoRepository.findByNombreContainingIgnoreCaseAndActivoTrue(nombre.trim());
        if (authentication == null || authentication.getName() == null) {
            return productos.stream().map(this::toProductoResponse).toList();
        }

        Usuario usuario = usuarioRepository.findByEmail(authentication.getName()).orElse(null);
        if (usuario == null || usuario.getZona() == null || isAdminOrEmployee(usuario)) {
            return productos.stream().map(this::toProductoResponse).toList();
        }

        return productos.stream()
            .filter(producto -> productoDisponibleEnZona(producto, usuario.getZona()))
            .map(this::toProductoResponse)
            .toList();
    }

    public List<ProductoResponse> listarProductosPorCategoria(Long categoriaId, org.springframework.security.core.Authentication authentication) {
        List<Producto> productos = categoriaRepository.findById(categoriaId)
            .map(productoRepository::findByCategoriaAndActivoTrue)
            .orElse(List.of());

        if (authentication == null || authentication.getName() == null) {
            return productos.stream().map(this::toProductoResponse).toList();
        }

        Usuario usuario = usuarioRepository.findByEmail(authentication.getName()).orElse(null);
        if (usuario == null || usuario.getZona() == null || isAdminOrEmployee(usuario)) {
            return productos.stream().map(this::toProductoResponse).toList();
        }

        return productos.stream()
            .filter(producto -> productoDisponibleEnZona(producto, usuario.getZona()))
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
            if (request.stock() >= 0) {
                crearInventarioInicial(saved, request.stock(), request.stockMinimo(), request.almacenId(), request.zonaId());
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

    private void crearInventarioInicial(Producto producto, Integer stock, Integer stockMinimo, Long almacenId, Long zonaId) {
        actualizarStockProducto(producto, stock, stockMinimo, almacenId, zonaId);
    }

    private void actualizarStockProducto(Producto producto, Integer stock) {
        actualizarStockProducto(producto, stock, null, null, null);
    }

    private void actualizarStockProducto(Producto producto, Integer stock, Integer stockMinimo, Long almacenId, Long zonaId) {
        Almacen almacen = resolveAlmacen(almacenId, zonaId);
        if (stock < 0) {
            throw new IllegalArgumentException("El stock no puede ser negativo.");
        }
        if (stockMinimo != null && stockMinimo < 0) {
            throw new IllegalArgumentException("El stock mínimo no puede ser negativo.");
        }

        Inventario inventario = inventarioRepository.findByProductoAndAlmacen(producto, almacen)
            .orElseGet(() -> {
                Inventario nuevo = new Inventario();
                nuevo.setProducto(producto);
                nuevo.setAlmacen(almacen);
                nuevo.setStockMinimo(stockMinimo == null ? 0 : stockMinimo);
                return nuevo;
            });

        inventario.setStockActual(stock);
        inventario.setStockMinimo(stockMinimo == null ? inventario.getStockMinimo() : stockMinimo);
        inventarioRepository.save(inventario);
    }

    private Almacen resolveAlmacen(Long almacenId, Long zonaId) {
        if (almacenId != null) {
            return almacenRepository.findById(almacenId)
                .filter(Almacen::getActivo)
                .orElseThrow(() -> new IllegalArgumentException("El almacén indicado no existe o está inactivo."));
        }

        if (zonaId != null) {
            Zona zona = zonaRepository.findById(zonaId)
                .filter(Zona::getActivo)
                .orElseThrow(() -> new IllegalArgumentException("La zona indicada no existe o está inactiva."));
            return almacenRepository.findByZonaAndActivoTrue(zona)
                .stream()
                .findFirst()
                .orElseThrow(() -> new IllegalArgumentException("No hay almacenes activos para la zona indicada."));
        }

        return almacenRepository.findByActivoTrue()
            .stream()
            .findFirst()
            .orElseThrow(() -> new IllegalArgumentException("No hay almacenes activos para asignar stock."));
    }

    private boolean productoDisponibleEnZona(Producto producto, Zona zona) {
        return inventarioRepository.findByProducto(producto)
            .stream()
            .anyMatch(inventario -> inventario.getAlmacen() != null
                && inventario.getAlmacen().getZona() != null
                && inventario.getAlmacen().getZona().getId().equals(zona.getId())
                && inventario.getStockActual() != null
                && inventario.getStockActual() > 0);
    }

    private boolean isAdminOrEmployee(Usuario usuario) {
        return usuario != null && ("ADMIN".equals(usuario.getRol().getNombre()) || "EMPLEADO".equals(usuario.getRol().getNombre()));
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
