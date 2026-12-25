package com.kendall.crop.kendallweb.repository;

import com.kendall.crop.kendallweb.entity.ChatMessage;
import com.kendall.crop.kendallweb.entity.Pedido;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ChatMessageRepository extends JpaRepository<ChatMessage, Long> {
    List<ChatMessage> findByPedidoOrderByCreadoEnAsc(Pedido pedido);
    Optional<ChatMessage> findFirstByPedidoOrderByCreadoEnDesc(Pedido pedido);
    List<ChatMessage> findByPedidoInOrderByCreadoEnDesc(List<Pedido> pedidos);
}
