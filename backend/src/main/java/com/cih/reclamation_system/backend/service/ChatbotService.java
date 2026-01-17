package com.cih.reclamation_system.backend.service;

import com.cih.reclamation_system.backend.dto.ChatResponseDTO;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.reactive.function.client.WebClientResponseException;

@Service
public class ChatbotService {

    private final WebClient webClient;

    public ChatbotService(WebClient.Builder webClientBuilder) {
        this.webClient = webClientBuilder.baseUrl("http://localhost:8003").build();
    }

    public ChatResponseDTO askQuestion(String question) {
        try {
            return webClient.post()
                    .uri("/chat")
                    .bodyValue(new java.util.HashMap<String, String>() {{
                        put("question", question);
                    }})
                    .retrieve()
                    .bodyToMono(ChatResponseDTO.class)
                    .block();
        } catch (WebClientResponseException e) {
            return new ChatResponseDTO("Erreur lors de l'appel au Chatbot", false, e.getMessage());
        } catch (Exception e) {
            return new ChatResponseDTO("Erreur inconnue", false, e.getMessage());
        }
    }
}
