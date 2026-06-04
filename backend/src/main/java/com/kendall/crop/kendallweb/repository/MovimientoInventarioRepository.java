package com.kendall.crop.kendallweb.repository;

import com.kendall.crop.kendallweb.entity.Inventario;
import com.kendall.crop.kendallweb.entity.MovimientoInventario;
import com.kendall.crop.kendallweb.entity.MovimientoTipo;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MovimientoInventarioRepository extends JpaRepository<MovimientoInventario, Long> {
    List<MovimientoInventario> findByInventarioOrderByCreadoEnDesc(Inventario inventario);

    List<MovimientoInventario> findByTipoOrderByCreadoEnDesc(MovimientoTipo tipo);
}
