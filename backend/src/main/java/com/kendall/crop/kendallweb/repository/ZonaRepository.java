package com.kendall.crop.kendallweb.repository;

import com.kendall.crop.kendallweb.entity.Zona;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ZonaRepository extends JpaRepository<Zona, Long> {
    List<Zona> findByActivoTrue();

    Optional<Zona> findByNombre(String nombre);
}
