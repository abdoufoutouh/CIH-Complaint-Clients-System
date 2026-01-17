package com.cih.reclamation_system.backend.controllers;

import com.cih.reclamation_system.backend.dto.ChatRequestDTO;
import com.cih.reclamation_system.backend.dto.ChatResponseDTO;
import com.cih.reclamation_system.backend.service.ChatbotService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/chatbot")
public class ChatbotController {

    private final ChatbotService chatbotService;

    public ChatbotController(ChatbotService chatbotService) {
        this.chatbotService = chatbotService;
    }

    @PostMapping("/ask")
    public ResponseEntity<ChatResponseDTO> askChatbot(@RequestBody ChatRequestDTO request) {
        ChatResponseDTO response = chatbotService.askQuestion(request.getQuestion());
        return ResponseEntity.ok(response);
    }
}
