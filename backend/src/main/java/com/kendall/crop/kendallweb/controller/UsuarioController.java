package com.kendall.crop.kendallweb.controller;

import com.kendall.crop.kendallweb.dto.ActualizarUsuarioRequest;
import com.kendall.crop.kendallweb.dto.CrearUsuarioRequest;
import com.kendall.crop.kendallweb.dto.UsuarioPerfilResponse;
import com.kendall.crop.kendallweb.dto.UsuarioResponse;
import com.kendall.crop.kendallweb.entity.UsuarioEstado;
import com.kendall.crop.kendallweb.service.UsuarioService;
import java.util.List;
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
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/usuarios")
public class UsuarioController {

    private final UsuarioService usuarioService;

    public UsuarioController(UsuarioService usuarioService) {
        this.usuarioService = usuarioService;
    }

    @GetMapping
    public List<UsuarioResponse> listarUsuarios(Authentication authentication) {
        return usuarioService.listarUsuarios(authentication);
    }

    @GetMapping("/perfil")
    public UsuarioPerfilResponse obtenerPerfil(Authentication authentication) {
        return usuarioService.obtenerPerfil(authentication);
    }

    @GetMapping("/rol/{rolNombre}")
    public List<UsuarioResponse> listarUsuariosPorRol(
        @PathVariable String rolNombre,
        Authentication authentication
    ) {
        return usuarioService.listarUsuariosPorRol(rolNombre, authentication);
    }

    @GetMapping("/{id}")
    public ResponseEntity<UsuarioResponse> obtenerUsuario(
        @PathVariable Long id,
        Authentication authentication
    ) {
        return usuarioService.buscarUsuarioPorId(id, authentication)
            .map(ResponseEntity::ok)
            .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @GetMapping("/estado/{estado}")
    public List<UsuarioResponse> listarUsuariosPorEstado(
        @PathVariable UsuarioEstado estado,
        Authentication authentication
    ) {
        return usuarioService.listarUsuariosPorEstado(estado, authentication);
    }

    @PostMapping
    public ResponseEntity<UsuarioResponse> crearUsuario(
        @RequestBody CrearUsuarioRequest request,
        Authentication authentication
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(usuarioService.crearUsuario(request, authentication));
    }

    @PutMapping("/{id}")
    public UsuarioResponse actualizarUsuario(
        @PathVariable Long id,
        @RequestBody ActualizarUsuarioRequest request,
        Authentication authentication
    ) {
        return usuarioService.actualizarUsuario(id, request, authentication);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminarUsuario(
        @PathVariable Long id,
        Authentication authentication
    ) {
        usuarioService.eliminarUsuario(id, authentication);
        return ResponseEntity.noContent().build();
    }
}
