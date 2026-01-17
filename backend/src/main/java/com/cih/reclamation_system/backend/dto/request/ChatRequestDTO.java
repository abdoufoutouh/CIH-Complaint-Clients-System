package com.cih.reclamation_system.backend.dto.request;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ChatRequestDTO {
    private String message;
    private Long userId;
    private String sessionId;
    private String context; // Additional context like user's current page, complaint ID, etc.
}

