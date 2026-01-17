package com.cih.reclamation_system.backend.dto;

import com.cih.reclamation_system.backend.models.Etat;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
public class ReclamationResponseDTO {
    private Long reclamationId;
    private String subject;
    private String description;
    private String attachmentUrl;
    private String attachmentFileName;
    private LocalDateTime updatedAt;
    private Boolean isRead;
    private Etat complaintStatus; // Added to distinguish between EN_COURS and RESOLUE

    public ReclamationResponseDTO(Long id, String subject, String description, String attachmentUrl, String attachmentFileName, LocalDateTime updatedAt) {
        this.reclamationId = id;
        this.subject = subject;
        this.description = description;
        this.attachmentUrl = attachmentUrl;
        this.attachmentFileName = attachmentFileName;
        this.updatedAt = updatedAt;
        this.isRead = false;
    }

    public ReclamationResponseDTO(Long id, String subject, String description, String attachmentUrl, String attachmentFileName, LocalDateTime updatedAt, boolean isRead) {
        this.reclamationId = id;
        this.subject = subject;
        this.description = description;
        this.attachmentUrl = attachmentUrl;
        this.attachmentFileName = attachmentFileName;
        this.updatedAt = updatedAt;
        this.isRead = isRead;
    }

    public ReclamationResponseDTO(Long id, String subject, String description, String attachmentUrl, String attachmentFileName, LocalDateTime updatedAt, Boolean isRead, Etat complaintStatus) {
        this.reclamationId = id;
        this.subject = subject;
        this.description = description;
        this.attachmentUrl = attachmentUrl;
        this.attachmentFileName = attachmentFileName;
        this.updatedAt = updatedAt;
        this.isRead = isRead != null ? isRead : false;
        this.complaintStatus = complaintStatus;
    }
}
