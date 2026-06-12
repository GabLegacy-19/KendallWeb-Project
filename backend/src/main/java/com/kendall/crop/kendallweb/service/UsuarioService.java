package com.kendall.crop.kendallweb.service;

import com.kendall.crop.kendallweb.dto.ActualizarUsuarioRequest;
import com.kendall.crop.kendallweb.dto.CrearUsuarioRequest;
import com.kendall.crop.kendallweb.dto.UsuarioPerfilResponse;
import com.kendall.crop.kendallweb.dto.UsuarioResponse;
import com.kendall.crop.kendallweb.entity.Pedido;
import com.kendall.crop.kendallweb.entity.PedidoEstado;
import com.kendall.crop.kendallweb.entity.Role;
import com.kendall.crop.kendallweb.entity.Usuario;
import com.kendall.crop.kendallweb.entity.UsuarioEstado;
import com.kendall.crop.kendallweb.repository.PedidoRepository;
import com.kendall.crop.kendallweb.repository.RoleRepository;
import com.kendall.crop.kendallweb.repository.UsuarioRepository;
import com.kendall.crop.kendallweb.repository.ZonaRepository;
import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class UsuarioService {

    private final UsuarioRepository usuarioRepository;
    private final RoleRepository roleRepository;
    private final ZonaRepository zonaRepository;
    private final PasswordEncoder passwordEncoder;
    private final PedidoRepository pedidoRepository;

    public UsuarioService(
        UsuarioRepository usuarioRepository,
        RoleRepository roleRepository,
        ZonaRepository zonaRepository,
        PasswordEncoder passwordEncoder,
        PedidoRepository pedidoRepository
    ) {
        this.usuarioRepository = usuarioRepository;
        this.roleRepository = roleRepository;
        this.zonaRepository = zonaRepository;
        this.passwordEncoder = passwordEncoder;
        this.pedidoRepository = pedidoRepository;
    }

    public List<UsuarioResponse> listarUsuarios(Authentication auth) {
        requireAdmin(auth);
        return usuarioRepository.findAll()
            .stream()
            .map(this::toUsuarioResponse)
            .toList();
    }

    public Optional<UsuarioResponse> buscarUsuarioPorId(Long id, Authentication auth) {
        requireAdmin(auth);
        return usuarioRepository.findById(id)
            .map(this::toUsuarioResponse);
    }

    public List<UsuarioResponse> listarUsuariosPorEstado(UsuarioEstado estado, Authentication auth) {
        requireInternal(auth);
        return usuarioRepository.findByEstado(estado)
            .stream()
            .map(this::toUsuarioResponse)
            .toList();
    }

    public List<UsuarioResponse> listarUsuariosPorRol(String rolNombre, Authentication auth) {
        requireAdmin(auth);
        return usuarioRepository.findByRol_Nombre(rolNombre.toUpperCase())
            .stream()
            .map(this::toUsuarioResponse)
            .toList();
    }

    public UsuarioResponse crearUsuario(CrearUsuarioRequest request, Authentication auth) {
        requireAdmin(auth);
        if (request.email() == null || request.email().isBlank()) {
            throw new IllegalArgumentException("El correo es obligatorio.");
        }
        if (request.password() == null || request.password().length() < 6) {
            throw new IllegalArgumentException("La contrasena debe tener al menos 6 caracteres.");
        }
        if (request.rolId() == null) {
            throw new IllegalArgumentException("El rol es obligatorio.");
        }
        if (usuarioRepository.existsByEmail(request.email().trim().toLowerCase())) {
            throw new IllegalArgumentException("El correo ya esta registrado.");
        }

        Role rol = roleRepository.findById(request.rolId())
            .orElseThrow(() -> new IllegalArgumentException("El rol indicado no existe."));

        Usuario usuario = new Usuario();
        usuario.setRol(rol);
        usuario.setNombres(clean(request.nombres()));
        usuario.setApellidos(clean(request.apellidos()));
        usuario.setEmail(request.email().trim().toLowerCase());
        usuario.setPasswordHash(passwordEncoder.encode(request.password()));
        usuario.setDni(clean(request.dni()));
        usuario.setTelefono(clean(request.telefono()));
        usuario.setDireccion(clean(request.direccion()));
        usuario.setEstado(request.estado() != null ? request.estado() : UsuarioEstado.INACTIVO);

        if (request.zonaId() != null) {
            usuario.setZona(zonaRepository.findById(request.zonaId())
                .orElseThrow(() -> new IllegalArgumentException("La zona indicada no existe.")));
        }

        Usuario saved = usuarioRepository.save(usuario);
        return toUsuarioResponse(saved);
    }

    public UsuarioResponse actualizarUsuario(Long id, ActualizarUsuarioRequest request, Authentication auth) {
        requireAdmin(auth);
        Usuario usuario = usuarioRepository.findById(id)
            .orElseThrow(() -> new IllegalArgumentException("Usuario no encontrado."));

        if (request.nombres() != null) {
            usuario.setNombres(clean(request.nombres()));
        }
        if (request.apellidos() != null) {
            usuario.setApellidos(clean(request.apellidos()));
        }
        if (request.telefono() != null) {
            usuario.setTelefono(clean(request.telefono()));
        }
        if (request.direccion() != null) {
            usuario.setDireccion(clean(request.direccion()));
        }
        if (request.rolId() != null) {
            Role rol = roleRepository.findById(request.rolId())
                .orElseThrow(() -> new IllegalArgumentException("El rol indicado no existe."));
            usuario.setRol(rol);
        }
        if (request.zonaId() != null) {
            usuario.setZona(zonaRepository.findById(request.zonaId())
                .orElseThrow(() -> new IllegalArgumentException("La zona indicada no existe.")));
        }
        if (request.estado() != null) {
            usuario.setEstado(request.estado());
        }

        Usuario saved = usuarioRepository.save(usuario);
        return toUsuarioResponse(saved);
    }

    public void eliminarUsuario(Long id, Authentication auth) {
        requireAdmin(auth);
        Usuario usuario = usuarioRepository.findById(id)
            .orElseThrow(() -> new IllegalArgumentException("Usuario no encontrado."));

        usuario.setEstado(UsuarioEstado.INACTIVO);
        usuarioRepository.save(usuario);
    }

    public UsuarioPerfilResponse obtenerPerfil(Authentication auth) {
        Usuario usuario = getAuthenticatedUser(auth);
        List<Pedido> pedidos = pedidoRepository.findByClienteOrderByCreadoEnDesc(usuario);

        long comprasTotales = pedidos.size();
        long comprasCanceladas = pedidos.stream()
            .filter(pedido -> pedido.getEstado() == PedidoEstado.CANCELADO)
            .count();
        BigDecimal montoGastado = pedidos.stream()
            .filter(pedido -> pedido.getEstado() != PedidoEstado.CANCELADO)
            .map(Pedido::getTotal)
            .reduce(BigDecimal.ZERO, BigDecimal::add);

        return new UsuarioPerfilResponse(
            usuario.getId(),
            usuario.getNombres(),
            usuario.getApellidos(),
            usuario.getEmail(),
            usuario.getDireccion(),
            usuario.getZona() != null ? usuario.getZona().getId() : null,
            usuario.getZona() != null ? usuario.getZona().getNombre() : null,
            comprasTotales,
            comprasCanceladas,
            montoGastado
        );
    }

    private Usuario getAuthenticatedUser(Authentication authentication) {
        if (authentication == null || authentication.getName() == null) {
            throw new IllegalArgumentException("Usuario no autenticado.");
        }

        return usuarioRepository.findByEmail(authentication.getName())
            .orElseThrow(() -> new IllegalArgumentException("Usuario no encontrado."));
    }

    private void requireAdmin(Authentication auth) {
        if (!hasRole(auth, "ADMIN")) {
            throw new IllegalArgumentException("Solo un administrador puede realizar esta accion.");
        }
    }

    private void requireInternal(Authentication auth) {
        if (!hasRole(auth, "ADMIN") && !hasRole(auth, "EMPLEADO")) {
            throw new IllegalArgumentException("Acceso denegado.");
        }
    }

    private boolean hasRole(Authentication auth, String roleName) {
        return auth != null && auth.getAuthorities().stream()
            .anyMatch(granted -> granted.getAuthority().equals("ROLE_" + roleName));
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

    private String clean(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }
}
