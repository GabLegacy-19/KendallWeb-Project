package com.kendall.crop.kendallweb.controller;

import com.kendall.crop.kendallweb.dto.ActualizarProductoRequest;
import com.kendall.crop.kendallweb.dto.CategoriaResponse;
import com.kendall.crop.kendallweb.dto.CrearProductoRequest;
import com.kendall.crop.kendallweb.dto.ProductoResponse;
import com.kendall.crop.kendallweb.service.CatalogoService;
import com.kendall.crop.kendallweb.service.CloudinaryService;
import java.util.List;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api")
public class CatalogoController {

    private final CatalogoService catalogoService;
    private final CloudinaryService cloudinaryService;

    public CatalogoController(CatalogoService catalogoService, CloudinaryService cloudinaryService) {
        this.catalogoService = catalogoService;
        this.cloudinaryService = cloudinaryService;
    }

    @GetMapping("/categorias")
    public List<CategoriaResponse> listarCategorias() {
        return catalogoService.listarCategorias();
    }

    @GetMapping("/productos")
    public List<ProductoResponse> listarProductos(Authentication authentication) {
        return catalogoService.listarProductos(authentication);
    }

    @GetMapping("/productos/{id}")
    public ResponseEntity<ProductoResponse> obtenerProducto(@PathVariable Long id) {
        return catalogoService.buscarProductoPorId(id)
            .map(ResponseEntity::ok)
            .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @GetMapping("/productos/buscar")
    public List<ProductoResponse> buscarProductos(@RequestParam String nombre, Authentication authentication) {
        return catalogoService.buscarProductosPorNombre(nombre, authentication);
    }

    @GetMapping("/productos/categoria/{categoriaId}")
    public List<ProductoResponse> listarProductosPorCategoria(@PathVariable Long categoriaId, Authentication authentication) {
        return catalogoService.listarProductosPorCategoria(categoriaId, authentication);
    }

    @PostMapping("/productos")
    public ResponseEntity<ProductoResponse> crearProducto(
        @RequestBody CrearProductoRequest request,
        Authentication authentication
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(catalogoService.crearProducto(request));
    }

    @PostMapping("/productos/imagen")
    public ResponseEntity<Map<String, String>> subirImagenProducto(
        @RequestParam("imagen") MultipartFile imagen
    ) {
        String imagenUrl = cloudinaryService.uploadImage(imagen);
        return ResponseEntity.ok(Map.of("imagenUrl", imagenUrl));
    }

    @PutMapping("/productos/{id}")
    public ProductoResponse actualizarProducto(
        @PathVariable Long id,
        @RequestBody ActualizarProductoRequest request,
        Authentication authentication
    ) {
        return catalogoService.actualizarProducto(id, request);
    }

    @DeleteMapping("/productos/{id}")
    public ResponseEntity<Void> eliminarProducto(
        @PathVariable Long id,
        Authentication authentication
    ) {
        catalogoService.eliminarProducto(id);
        return ResponseEntity.noContent().build();
    }
}
