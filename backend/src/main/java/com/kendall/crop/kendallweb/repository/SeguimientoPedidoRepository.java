package com.kendall.crop.kendallweb.repository;

import com.kendall.crop.kendallweb.entity.Pedido;
import com.kendall.crop.kendallweb.entity.SeguimientoPedido;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SeguimientoPedidoRepository extends JpaRepository<SeguimientoPedido, Long> {
    List<SeguimientoPedido> findByPedidoOrderByCreadoEnAsc(Pedido pedido);
}
