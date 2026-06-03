package com.kendall.crop.kendallweb.service;

import com.kendall.crop.kendallweb.dto.UsuarioResponse;
import com.kendall.crop.kendallweb.entity.Usuario;
import com.kendall.crop.kendallweb.entity.UsuarioEstado;
import com.kendall.crop.kendallweb.repository.UsuarioRepository;
import java.util.List;
import java.util.Optional;
import org.springframework.stereotype.Service;

@Service
public class UsuarioService {

    private final UsuarioRepository usuarioRepository;

    public UsuarioService(UsuarioRepository usuarioRepository) {
        this.usuarioRepository = usuarioRepository;
    }

    public List<UsuarioResponse> listarUsuarios() {
        return usuarioRepository.findAll()
            .stream()
            .map(this::toUsuarioResponse)
            .toList();
    }

    public Optional<UsuarioResponse> buscarUsuarioPorId(Long id) {
        return usuarioRepository.findById(id)
            .map(this::toUsuarioResponse);
    }

    public List<UsuarioResponse> listarUsuariosPorEstado(UsuarioEstado estado) {
        return usuarioRepository.findByEstado(estado)
            .stream()
            .map(this::toUsuarioResponse)
            .toList();
    }

    private UsuarioResponse toUsuarioResponse(Usuario usuario) {
        return new UsuarioResponse(
            usuario.getId(),
            usuario.getNombres(),
            usuario.getApellidos(),
            usuario.getEmail(),
            usuario.getDni(),
            usuario.getTelefono(),
            usuario.getDireccion(),
            usuario.getEstado(),
            usuario.getRol().getId(),
            usuario.getRol().getNombre(),
            usuario.getZona() != null ? usuario.getZona().getId() : null,
            usuario.getZona() != null ? usuario.getZona().getNombre() : null,
            usuario.getCreadoEn(),
            usuario.getActualizadoEn()
        );
    }
}
