package com.kendall.crop.kendallweb.repository;

import com.kendall.crop.kendallweb.entity.Pedido;
import com.kendall.crop.kendallweb.entity.PedidoEstado;
import com.kendall.crop.kendallweb.entity.Usuario;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PedidoRepository extends JpaRepository<Pedido, Long> {
    Optional<Pedido> findByCodigo(String codigo);

    List<Pedido> findByClienteOrderByCreadoEnDesc(Usuario cliente);

    List<Pedido> findByEmpleadoOrderByCreadoEnDesc(Usuario empleado);

    List<Pedido> findByEstadoOrderByCreadoEnDesc(PedidoEstado estado);
}
