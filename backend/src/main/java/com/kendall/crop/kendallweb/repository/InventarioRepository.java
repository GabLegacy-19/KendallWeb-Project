package com.kendall.crop.kendallweb.repository;

import com.kendall.crop.kendallweb.entity.Almacen;
import com.kendall.crop.kendallweb.entity.Inventario;
import com.kendall.crop.kendallweb.entity.Producto;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface InventarioRepository extends JpaRepository<Inventario, Long> {
    List<Inventario> findByProducto(Producto producto);

    List<Inventario> findByAlmacen(Almacen almacen);

    Optional<Inventario> findByProductoAndAlmacen(Producto producto, Almacen almacen);

    @Query("select i from Inventario i where i.stockActual <= i.stockMinimo")
    List<Inventario> findInventariosBajoStock();
}
