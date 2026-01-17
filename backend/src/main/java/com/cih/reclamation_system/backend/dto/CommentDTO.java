package com.cih.reclamation_system.backend.dto;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class CommentDTO {
    private Long id;
    private String content;
    private String authorName;
    private String authorRole;
    private LocalDateTime createdAt;
    private boolean isInternalNote;
}
