package com.kendall.crop.kendallweb.service;

import com.kendall.crop.kendallweb.dto.AuthResponse;
import com.kendall.crop.kendallweb.dto.LoginRequest;
import com.kendall.crop.kendallweb.dto.RegisterRequest;
import com.kendall.crop.kendallweb.dto.SolicitudEmpleadoRequest;
import com.kendall.crop.kendallweb.dto.UsuarioResponse;
import com.kendall.crop.kendallweb.entity.Role;
import com.kendall.crop.kendallweb.entity.Usuario;
import com.kendall.crop.kendallweb.entity.UsuarioEstado;
import com.kendall.crop.kendallweb.entity.Zona;
import com.kendall.crop.kendallweb.repository.RoleRepository;
import com.kendall.crop.kendallweb.repository.UsuarioRepository;
import com.kendall.crop.kendallweb.repository.ZonaRepository;
import com.kendall.crop.kendallweb.security.JwtService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private final UsuarioRepository usuarioRepository;
    private final RoleRepository roleRepository;
    private final ZonaRepository zonaRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(
        UsuarioRepository usuarioRepository,
        RoleRepository roleRepository,
        ZonaRepository zonaRepository,
        PasswordEncoder passwordEncoder,
        JwtService jwtService
    ) {
        this.usuarioRepository = usuarioRepository;
        this.roleRepository = roleRepository;
        this.zonaRepository = zonaRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    public AuthResponse register(RegisterRequest request) {
        validateRegisterRequest(request);

        if (usuarioRepository.existsByEmail(request.email().trim().toLowerCase())) {
            throw new IllegalArgumentException("El correo ya esta registrado.");
        }

        Role clienteRole = roleRepository.findByNombre("CLIENTE")
            .orElseThrow(() -> new IllegalStateException("No existe el rol CLIENTE."));
        Zona zona = request.zonaId() != null
            ? zonaRepository.findById(request.zonaId())
                .orElseThrow(() -> new IllegalArgumentException("La zona indicada no existe."))
            : null;

        Usuario usuario = new Usuario();
        usuario.setRol(clienteRole);
        usuario.setZona(zona);
        usuario.setNombres(request.nombres().trim());
        usuario.setApellidos(clean(request.apellidos()));
        usuario.setEmail(request.email().trim().toLowerCase());
        usuario.setPasswordHash(passwordEncoder.encode(request.password()));
        usuario.setDni(clean(request.dni()));
        usuario.setTelefono(clean(request.telefono()));
        usuario.setDireccion(clean(request.direccion()));
        usuario.setEstado(UsuarioEstado.ACTIVO);

        Usuario saved = usuarioRepository.save(usuario);
        return toAuthResponse(saved);
    }

    public AuthResponse solicitarEmpleado(SolicitudEmpleadoRequest request) {
        validateSolicitudEmpleadoRequest(request);

        if (usuarioRepository.existsByEmail(request.email().trim().toLowerCase())) {
            throw new IllegalArgumentException("El correo ya esta registrado.");
        }

        Role empleadoRole = roleRepository.findByNombre("EMPLEADO")
            .orElseThrow(() -> new IllegalStateException("No existe el rol EMPLEADO."));
        Zona zona = request.zonaId() != null
            ? zonaRepository.findById(request.zonaId())
                .orElseThrow(() -> new IllegalArgumentException("La zona indicada no existe."))
            : null;

        Usuario usuario = new Usuario();
        usuario.setRol(empleadoRole);
        usuario.setZona(zona);
        usuario.setNombres(request.nombres().trim());
        usuario.setApellidos(clean(request.apellidos()));
        usuario.setEmail(request.email().trim().toLowerCase());
        usuario.setPasswordHash(passwordEncoder.encode(request.password()));
        usuario.setDni(clean(request.dni()));
        usuario.setTelefono(clean(request.telefono()));
        usuario.setDireccion(clean(request.direccion()));
        usuario.setEstado(UsuarioEstado.INACTIVO);

        Usuario saved = usuarioRepository.save(usuario);
        return toAuthResponse(saved);
    }

    private void validateSolicitudEmpleadoRequest(SolicitudEmpleadoRequest request) {
        if (request.nombres() == null || request.nombres().isBlank()) {
            throw new IllegalArgumentException("El nombre es obligatorio.");
        }
        if (request.email() == null || request.email().isBlank()) {
            throw new IllegalArgumentException("El correo es obligatorio.");
        }
        if (request.password() == null || request.password().length() < 6) {
            throw new IllegalArgumentException("La contrasena debe tener al menos 6 caracteres.");
        }
    }

    public AuthResponse login(LoginRequest request) {
        if (request.email() == null || request.email().isBlank() || request.password() == null || request.password().isBlank()) {
            throw new IllegalArgumentException("Correo y contrasena son obligatorios.");
        }

        Usuario usuario = usuarioRepository.findByEmail(request.email().trim().toLowerCase())
            .orElseThrow(() -> new IllegalArgumentException("Credenciales invalidas."));

        if (!passwordEncoder.matches(request.password(), usuario.getPasswordHash())) {
            throw new IllegalArgumentException("Credenciales invalidas.");
        }

        if (usuario.getEstado() != UsuarioEstado.ACTIVO) {
            throw new IllegalArgumentException("El usuario no esta activo.");
        }

        return toAuthResponse(usuario);
    }

    private void validateRegisterRequest(RegisterRequest request) {
        if (request.nombres() == null || request.nombres().isBlank()) {
            throw new IllegalArgumentException("El nombre es obligatorio.");
        }
        if (request.email() == null || request.email().isBlank()) {
            throw new IllegalArgumentException("El correo es obligatorio.");
        }
        if (request.password() == null || request.password().length() < 6) {
            throw new IllegalArgumentException("La contrasena debe tener al menos 6 caracteres.");
        }
    }

    private AuthResponse toAuthResponse(Usuario usuario) {
        return new AuthResponse(
            jwtService.generateToken(usuario),
            "Bearer",
            toUsuarioResponse(usuario)
        );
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
