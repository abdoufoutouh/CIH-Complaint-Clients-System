package com.cih.reclamation_system.backend.dto.request;

import lombok.Data;

@Data
public class SendMessageRequest {
    private String subject;
    private String body;
    private String attachmentUrl;       // optional
    private String attachmentFileName;  // optional
}
