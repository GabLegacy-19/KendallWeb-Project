package com.kendall.crop.kendallweb.repository;

import com.kendall.crop.kendallweb.entity.Categoria;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CategoriaRepository extends JpaRepository<Categoria, Long> {
    List<Categoria> findByActivoTrue();

    Optional<Categoria> findByNombre(String nombre);
}
