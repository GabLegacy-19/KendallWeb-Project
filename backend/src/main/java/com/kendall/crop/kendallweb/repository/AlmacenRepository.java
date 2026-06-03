package com.kendall.crop.kendallweb.repository;

import com.kendall.crop.kendallweb.entity.Almacen;
import com.kendall.crop.kendallweb.entity.Zona;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AlmacenRepository extends JpaRepository<Almacen, Long> {
    List<Almacen> findByActivoTrue();

    List<Almacen> findByZonaAndActivoTrue(Zona zona);
}
