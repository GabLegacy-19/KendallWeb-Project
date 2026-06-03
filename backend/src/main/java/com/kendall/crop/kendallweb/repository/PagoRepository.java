package com.kendall.crop.kendallweb.repository;

import com.kendall.crop.kendallweb.entity.Pago;
import com.kendall.crop.kendallweb.entity.PagoEstado;
import com.kendall.crop.kendallweb.entity.Pedido;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PagoRepository extends JpaRepository<Pago, Long> {
    Optional<Pago> findByPedido(Pedido pedido);

    Optional<Pago> findByCodigoOperacion(String codigoOperacion);

    List<Pago> findByEstado(PagoEstado estado);
}
