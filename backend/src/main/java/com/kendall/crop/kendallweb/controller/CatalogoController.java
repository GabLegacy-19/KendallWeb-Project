package com.kendall.crop.kendallweb.controller;

import com.kendall.crop.kendallweb.dto.CategoriaResponse;
import com.kendall.crop.kendallweb.dto.ProductoResponse;
import com.kendall.crop.kendallweb.service.CatalogoService;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class CatalogoController {

    private final CatalogoService catalogoService;

    public CatalogoController(CatalogoService catalogoService) {
        this.catalogoService = catalogoService;
    }

    @GetMapping("/categorias")
    public List<CategoriaResponse> listarCategorias() {
        return catalogoService.listarCategorias();
    }

    @GetMapping("/productos")
    public List<ProductoResponse> listarProductos() {
        return catalogoService.listarProductos();
    }

    @GetMapping("/productos/{id}")
    public ResponseEntity<ProductoResponse> obtenerProducto(@PathVariable Long id) {
        return catalogoService.buscarProductoPorId(id)
            .map(ResponseEntity::ok)
            .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @GetMapping("/productos/buscar")
    public List<ProductoResponse> buscarProductos(@RequestParam String nombre) {
        return catalogoService.buscarProductosPorNombre(nombre);
    }

    @GetMapping("/productos/categoria/{categoriaId}")
    public List<ProductoResponse> listarProductosPorCategoria(@PathVariable Long categoriaId) {
        return catalogoService.listarProductosPorCategoria(categoriaId);
    }
}
