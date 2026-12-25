package com.kendall.crop.kendallweb.controller;

import com.kendall.crop.kendallweb.dto.ChatMessageRequest;
import com.kendall.crop.kendallweb.dto.ChatMessageResponse;
import com.kendall.crop.kendallweb.dto.ChatThreadResponse;
import com.kendall.crop.kendallweb.service.ChatService;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/chat")
public class ChatController {

    private final ChatService chatService;

    public ChatController(ChatService chatService) {
        this.chatService = chatService;
    }

    @GetMapping("/threads")
    public ResponseEntity<List<ChatThreadResponse>> listarHilos(Authentication authentication) {
        return ResponseEntity.ok(chatService.listarHilos(authentication));
    }

    @GetMapping("/pedidos/{pedidoId}/mensajes")
    public ResponseEntity<List<ChatMessageResponse>> listarMensajes(
        @PathVariable Long pedidoId,
        Authentication authentication
    ) {
        return ResponseEntity.ok(chatService.listarMensajes(pedidoId, authentication));
    }

    @PostMapping("/mensajes")
    public ResponseEntity<ChatMessageResponse> enviarMensaje(
        @RequestBody ChatMessageRequest request,
        Authentication authentication
    ) {
        return ResponseEntity.ok(chatService.enviarMensaje(request, authentication));
    }
}
