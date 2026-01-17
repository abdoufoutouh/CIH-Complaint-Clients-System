package com.cih.reclamation_system.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ReponseViewDTO {
    private String subject;
    private String description;
    private String attachmentUrl;
    private String attachmentFileName;
    private LocalDateTime updatedAt;
}
