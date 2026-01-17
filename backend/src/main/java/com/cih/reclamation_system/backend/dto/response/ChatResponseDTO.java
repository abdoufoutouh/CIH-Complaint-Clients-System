package com.cih.reclamation_system.backend.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ChatResponseDTO {
    private String message;
    private boolean success;
    private LocalDateTime timestamp;
    private String sessionId;
    private List<String> suggestions; // Suggested follow-up questions
    private String source; // Source of the information (e.g., "knowledge_base", "faq")
    private Double confidence; // Confidence score of the response
}

