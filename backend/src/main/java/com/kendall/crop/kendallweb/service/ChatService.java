package com.kendall.crop.kendallweb.service;

import com.kendall.crop.kendallweb.dto.ChatMessageRequest;
import com.kendall.crop.kendallweb.dto.ChatMessageResponse;
import com.kendall.crop.kendallweb.dto.ChatThreadResponse;
import com.kendall.crop.kendallweb.entity.ChatMessage;
import com.kendall.crop.kendallweb.entity.Pedido;
import com.kendall.crop.kendallweb.entity.PedidoEstado;
import com.kendall.crop.kendallweb.entity.Usuario;
import com.kendall.crop.kendallweb.repository.ChatMessageRepository;
import com.kendall.crop.kendallweb.repository.PedidoRepository;
import com.kendall.crop.kendallweb.repository.UsuarioRepository;
import java.util.Collections;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ChatService {

    private final ChatMessageRepository chatMessageRepository;
    private final PedidoRepository pedidoRepository;
    private final UsuarioRepository usuarioRepository;

    public ChatService(
        ChatMessageRepository chatMessageRepository,
        PedidoRepository pedidoRepository,
        UsuarioRepository usuarioRepository
    ) {
        this.chatMessageRepository = chatMessageRepository;
        this.pedidoRepository = pedidoRepository;
        this.usuarioRepository = usuarioRepository;
    }

    public List<ChatThreadResponse> listarHilos(Authentication auth) {
        Usuario usuario = getAuthenticatedUser(auth);
        if (hasRole(auth, "ADMIN")) {
            return pedidoRepository.findAll().stream()
                .map(this::toChatThreadResponse)
                .collect(Collectors.toList());
        }

        if (hasRole(auth, "EMPLEADO")) {
            return pedidoRepository.findByEmpleadoOrderByCreadoEnDesc(usuario).stream()
                .map(this::toChatThreadResponse)
                .collect(Collectors.toList());
        }

        if (hasRole(auth, "CLIENTE")) {
            return pedidoRepository.findByClienteOrderByCreadoEnDesc(usuario).stream()
                .filter(pedido -> pedido.getEmpleado() != null)
                .map(this::toChatThreadResponse)
                .collect(Collectors.toList());
        }

        return Collections.emptyList();
    }

    public List<ChatMessageResponse> listarMensajes(Long pedidoId, Authentication auth) {
        Usuario usuario = getAuthenticatedUser(auth);
        Pedido pedido = getPedido(pedidoId);
        requireChatAccess(pedido, usuario, auth);

        return chatMessageRepository.findByPedidoOrderByCreadoEnAsc(pedido).stream()
            .map(this::toChatMessageResponse)
            .collect(Collectors.toList());
    }

    @Transactional
    public ChatMessageResponse enviarMensaje(ChatMessageRequest request, Authentication auth) {
        Usuario emisor = getAuthenticatedUser(auth);
        if (request.texto() == null || request.texto().isBlank()) {
            throw new IllegalArgumentException("El mensaje no puede estar vacio.");
        }

        Pedido pedido = getPedido(request.pedidoId());
        requireChatAccess(pedido, emisor, auth);
        if (isChatClosed(pedido)) {
            throw new IllegalArgumentException("El chat de este pedido esta cerrado porque ya fue entregado o cancelado.");
        }

        if (hasRole(auth, "EMPLEADO") && pedido.getEmpleado() == null) {
            pedido.setEmpleado(emisor);
            pedidoRepository.save(pedido);
        }

        Usuario receptor = deriveReceptor(pedido, emisor, auth, request.receptorId());
        if (receptor == null) {
            throw new IllegalArgumentException("No se pudo determinar el receptor del mensaje.");
        }

        ChatMessage chatMessage = new ChatMessage();
        chatMessage.setPedido(pedido);
        chatMessage.setEmisor(emisor);
        chatMessage.setReceptor(receptor);
        chatMessage.setTexto(request.texto().trim());

        return toChatMessageResponse(chatMessageRepository.save(chatMessage));
    }

    private Usuario deriveReceptor(Pedido pedido, Usuario emisor, Authentication auth, Long receptorId) {
        if (hasRole(auth, "ADMIN") && receptorId != null) {
            return usuarioRepository.findById(receptorId)
                .orElseThrow(() -> new IllegalArgumentException("Receptor no encontrado."));
        }

        if (emisor.getId().equals(pedido.getCliente().getId())) {
            return Optional.ofNullable(pedido.getEmpleado()).orElseThrow(
                () -> new IllegalArgumentException("El pedido no esta asignado aun a un empleado."));
        }

        if (pedido.getCliente() != null && emisor.getId().equals(pedido.getCliente().getId())) {
            return pedido.getEmpleado();
        }

        if (pedido.getEmpleado() != null && emisor.getId().equals(pedido.getEmpleado().getId())) {
            return pedido.getCliente();
        }

        if (hasRole(auth, "EMPLEADO")) {
            return pedido.getCliente();
        }

        return null;
    }

    private void requireChatAccess(Pedido pedido, Usuario usuario, Authentication auth) {
        if (hasRole(auth, "ADMIN")) {
            return;
        }

        if (hasRole(auth, "CLIENTE") && pedido.getCliente() != null && pedido.getCliente().getId().equals(usuario.getId()) && pedido.getEmpleado() != null) {
            return;
        }

        if (hasRole(auth, "EMPLEADO") && pedido.getEmpleado() != null && pedido.getEmpleado().getId().equals(usuario.getId())) {
            return;
        }

        throw new IllegalArgumentException("Acceso denegado al chat de este pedido.");
    }

    private Pedido getPedido(Long pedidoId) {
        return pedidoRepository.findById(pedidoId)
            .orElseThrow(() -> new IllegalArgumentException("Pedido no encontrado."));
    }

    private Usuario getAuthenticatedUser(Authentication authentication) {
        if (authentication == null || authentication.getName() == null) {
            throw new IllegalArgumentException("Usuario no autenticado.");
        }
        return usuarioRepository.findByEmail(authentication.getName())
            .orElseThrow(() -> new IllegalArgumentException("Usuario no encontrado."));
    }

    private boolean hasRole(Authentication auth, String roleName) {
        return auth != null && auth.getAuthorities().stream()
            .anyMatch(granted -> granted.getAuthority().equals("ROLE_" + roleName));
    }

    private ChatMessageResponse toChatMessageResponse(ChatMessage message) {
        return new ChatMessageResponse(
            message.getId(),
            message.getPedido().getId(),
            message.getPedido().getCodigo(),
            message.getEmisor().getId(),
            message.getEmisor().getEmail(),
            message.getEmisor().getNombres() + " " + message.getEmisor().getApellidos(),
            message.getEmisor().getRol().getNombre(),
            message.getReceptor() != null ? message.getReceptor().getId() : null,
            message.getReceptor() != null ? message.getReceptor().getEmail() : null,
            message.getReceptor() != null ? message.getReceptor().getNombres() + " " + message.getReceptor().getApellidos() : null,
            message.getReceptor() != null ? message.getReceptor().getRol().getNombre() : null,
            message.getTexto(),
            message.getCreadoEn()
        );
    }

    private ChatThreadResponse toChatThreadResponse(Pedido pedido) {
        String ultimoTexto = chatMessageRepository.findFirstByPedidoOrderByCreadoEnDesc(pedido)
            .map(ChatMessage::getTexto)
            .orElse("Sin mensajes aun.");

        Long empleadoId = pedido.getEmpleado() != null ? pedido.getEmpleado().getId() : null;
        String empleadoNombre = pedido.getEmpleado() != null
            ? pedido.getEmpleado().getNombres() + " " + pedido.getEmpleado().getApellidos()
            : "Sin empleado asignado";

        return new ChatThreadResponse(
            pedido.getId(),
            pedido.getCodigo(),
            pedido.getEstado() != null ? pedido.getEstado().name() : null,
            pedido.getCliente() != null ? pedido.getCliente().getId() : null,
            pedido.getCliente() != null ? pedido.getCliente().getNombres() + " " + pedido.getCliente().getApellidos() : "Cliente desconocido",
            empleadoId,
            empleadoNombre,
            ultimoTexto,
            pedido.getActualizadoEn()
        );
    }

    private boolean isChatClosed(Pedido pedido) {
        return pedido.getEstado() == PedidoEstado.ENTREGADO || pedido.getEstado() == PedidoEstado.CANCELADO;
    }
}
