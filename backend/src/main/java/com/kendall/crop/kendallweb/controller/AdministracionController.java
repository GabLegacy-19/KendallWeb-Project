package com.kendall.crop.kendallweb.controller;

import com.kendall.crop.kendallweb.dto.CrearMovimientoInventarioRequest;
import com.kendall.crop.kendallweb.dto.InventarioResponse;
import com.kendall.crop.kendallweb.entity.Role;
import com.kendall.crop.kendallweb.entity.Zona;
import com.kendall.crop.kendallweb.repository.RoleRepository;
import com.kendall.crop.kendallweb.repository.ZonaRepository;
import com.kendall.crop.kendallweb.service.InventarioService;
import java.util.List;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class AdministracionController {

    private final RoleRepository roleRepository;
    private final ZonaRepository zonaRepository;
    private final InventarioService inventarioService;

    public AdministracionController(
        RoleRepository roleRepository,
        ZonaRepository zonaRepository,
        InventarioService inventarioService
    ) {
        this.roleRepository = roleRepository;
        this.zonaRepository = zonaRepository;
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
