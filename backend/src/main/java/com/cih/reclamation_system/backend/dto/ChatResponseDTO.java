package com.cih.reclamation_system.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
public class ChatResponseDTO {
    private String response;
    private boolean success;
    private String error;
}
