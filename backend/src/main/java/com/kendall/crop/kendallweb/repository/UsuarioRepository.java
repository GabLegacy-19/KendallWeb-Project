package com.kendall.crop.kendallweb.repository;

import com.kendall.crop.kendallweb.entity.Usuario;
import com.kendall.crop.kendallweb.entity.UsuarioEstado;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UsuarioRepository extends JpaRepository<Usuario, Long> {
    Optional<Usuario> findByEmail(String email);

    boolean existsByEmail(String email);

    List<Usuario> findByEstado(UsuarioEstado estado);

    List<Usuario> findByRol_Nombre(String nombre);

    List<Usuario> findByRol_NombreAndZona(String nombre, com.kendall.crop.kendallweb.entity.Zona zona);
}
