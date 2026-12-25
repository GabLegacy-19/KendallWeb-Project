package com.kendall.crop.kendallweb.controller;

import com.kendall.crop.kendallweb.dto.CrearAlmacenRequest;
import com.kendall.crop.kendallweb.dto.CrearMovimientoInventarioRequest;
import com.kendall.crop.kendallweb.dto.CrearZonaRequest;
import com.kendall.crop.kendallweb.dto.InventarioResponse;
import com.kendall.crop.kendallweb.entity.Almacen;
import com.kendall.crop.kendallweb.entity.Role;
import com.kendall.crop.kendallweb.entity.Zona;
import com.kendall.crop.kendallweb.repository.AlmacenRepository;
import com.kendall.crop.kendallweb.repository.RoleRepository;
import com.kendall.crop.kendallweb.repository.ZonaRepository;
import com.kendall.crop.kendallweb.service.InventarioService;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class AdministracionController {

    private final RoleRepository roleRepository;
    private final ZonaRepository zonaRepository;
    private final AlmacenRepository almacenRepository;
    private final InventarioService inventarioService;

    public AdministracionController(
        RoleRepository roleRepository,
        ZonaRepository zonaRepository,
        AlmacenRepository almacenRepository,
        InventarioService inventarioService
    ) {
        this.roleRepository = roleRepository;
        this.zonaRepository = zonaRepository;
        this.almacenRepository = almacenRepository;
        this.inventarioService = inventarioService;
    }

    @GetMapping("/roles")
    public List<Role> listarRoles() {
        return roleRepository.findAll();
    }

    @GetMapping("/zonas")
    public List<Zona> listarZonas() {
        return zonaRepository.findByActivoTrue();
    }

    @PostMapping("/zonas")
    public ResponseEntity<Zona> crearZona(@RequestBody CrearZonaRequest request) {
        Zona zona = new Zona();
        zona.setNombre(request.nombre());
        zona.setDescripcion(request.descripcion());
        zona.setActivo(request.activo() == null ? true : request.activo());
        return ResponseEntity.status(HttpStatus.CREATED).body(zonaRepository.save(zona));
    }

    @PutMapping("/zonas/{id}")
    public ResponseEntity<Zona> actualizarZona(@PathVariable Long id, @RequestBody CrearZonaRequest request) {
        return zonaRepository.findById(id)
            .map(zona -> {
                if (request.nombre() != null && !request.nombre().isBlank()) {
                    zona.setNombre(request.nombre().trim());
                }
                if (request.descripcion() != null) {
                    String descripcion = request.descripcion().trim();
                    zona.setDescripcion(descripcion.isEmpty() ? null : descripcion);
                }
                if (request.activo() != null) {
                    zona.setActivo(request.activo());
                }
                return ResponseEntity.ok(zonaRepository.save(zona));
            })
            .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @GetMapping("/almacenes")
    public List<Almacen> listarAlmacenes() {
        return almacenRepository.findAll();
    }

    @PostMapping("/almacenes")
    public ResponseEntity<Almacen> crearAlmacen(@RequestBody CrearAlmacenRequest request) {
        Zona zona = zonaRepository.findById(request.zonaId())
            .orElseThrow(() -> new IllegalArgumentException("La zona indicada no existe."));

        Almacen almacen = new Almacen();
        almacen.setZona(zona);
        almacen.setNombre(request.nombre());
        almacen.setDireccion(request.direccion());
        almacen.setActivo(request.activo() == null ? true : request.activo());
        return ResponseEntity.status(HttpStatus.CREATED).body(almacenRepository.save(almacen));
    }

    @PutMapping("/almacenes/{id}")
    public ResponseEntity<Almacen> actualizarAlmacen(@PathVariable Long id, @RequestBody CrearAlmacenRequest request) {
        return almacenRepository.findById(id)
            .map(almacen -> {
                if (request.zonaId() != null) {
                    Zona zona = zonaRepository.findById(request.zonaId())
                        .orElseThrow(() -> new IllegalArgumentException("La zona indicada no existe."));
                    almacen.setZona(zona);
                }
                if (request.nombre() != null && !request.nombre().isBlank()) {
                    almacen.setNombre(request.nombre().trim());
                }
                if (request.direccion() != null) {
                    String direccion = request.direccion().trim();
                    almacen.setDireccion(direccion.isEmpty() ? null : direccion);
                }
                if (request.activo() != null) {
                    almacen.setActivo(request.activo());
                }
                return ResponseEntity.ok(almacenRepository.save(almacen));
            })
            .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @GetMapping("/inventarios")
    public List<InventarioResponse> listarInventarios() {
        return inventarioService.listarInventarios();
    }

    @GetMapping("/inventarios/bajo-stock")
    public List<InventarioResponse> listarInventariosBajoStock() {
        return inventarioService.listarInventariosBajoStock();
    }

    @PostMapping("/inventarios/{inventarioId}/reposicionar")
    public InventarioResponse reposicionarInventario(
        @PathVariable Long inventarioId,
        @RequestBody CrearMovimientoInventarioRequest request,
        Authentication authentication
    ) {
        return inventarioService.reposicionarInventario(inventarioId, request, authentication);
    }
}
