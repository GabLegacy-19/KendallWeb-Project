package com.kendall.crop.kendallweb.controller;

import com.kendall.crop.kendallweb.dto.ChatMessageRequest;
import com.kendall.crop.kendallweb.dto.ChatMessageResponse;
import com.kendall.crop.kendallweb.service.ChatService;
import java.security.Principal;
import org.springframework.messaging.handler.annotation.DestinationVariable;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;

@Controller
public class ChatWebSocketController {

    private final ChatService chatService;
    private final SimpMessagingTemplate messagingTemplate;

    public ChatWebSocketController(ChatService chatService, SimpMessagingTemplate messagingTemplate) {
        this.chatService = chatService;
        this.messagingTemplate = messagingTemplate;
    }

    @MessageMapping("/chat/{pedidoId}")
    public void sendMessage(
        @DestinationVariable Long pedidoId,
        @Payload ChatMessageRequest request,
        Principal principal
    ) {
        ChatMessageResponse message = chatService.enviarMensaje(request, (org.springframework.security.core.Authentication) principal);
        messagingTemplate.convertAndSend("/topic/chat/" + pedidoId, message);
    }
}
