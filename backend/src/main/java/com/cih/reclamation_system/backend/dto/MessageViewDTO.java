package com.cih.reclamation_system.backend.dto;

import com.cih.reclamation_system.backend.models.senderType;
import lombok.AllArgsConstructor;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@AllArgsConstructor
public class MessageViewDTO {
    private Long id;
    private Long reclamationId;
    private senderType senderType;
    private Long senderId;
    private String subject;
    private String body;
    private String attachmentUrl;
    private String attachmentFileName;
    private boolean readByAgent;
    private boolean readByClient;
    private LocalDateTime createdAt;
}
