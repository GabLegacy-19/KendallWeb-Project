package com.kendall.crop.kendallweb.controller;

import com.kendall.crop.kendallweb.dto.UsuarioResponse;
import com.kendall.crop.kendallweb.entity.UsuarioEstado;
import com.kendall.crop.kendallweb.service.UsuarioService;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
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
    public List<UsuarioResponse> listarUsuarios() {
        return usuarioService.listarUsuarios();
    }

    @GetMapping("/{id}")
    public ResponseEntity<UsuarioResponse> obtenerUsuario(@PathVariable Long id) {
        return usuarioService.buscarUsuarioPorId(id)
            .map(ResponseEntity::ok)
            .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @GetMapping("/estado/{estado}")
    public List<UsuarioResponse> listarUsuariosPorEstado(@PathVariable UsuarioEstado estado) {
        return usuarioService.listarUsuariosPorEstado(estado);
    }
}
