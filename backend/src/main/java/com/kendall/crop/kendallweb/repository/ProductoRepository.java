package com.kendall.crop.kendallweb.repository;

import com.kendall.crop.kendallweb.entity.Categoria;
import com.kendall.crop.kendallweb.entity.Producto;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProductoRepository extends JpaRepository<Producto, Long> {
    List<Producto> findByActivoTrue();

    List<Producto> findByCategoriaAndActivoTrue(Categoria categoria);

    List<Producto> findByNombreContainingIgnoreCaseAndActivoTrue(String nombre);
}
