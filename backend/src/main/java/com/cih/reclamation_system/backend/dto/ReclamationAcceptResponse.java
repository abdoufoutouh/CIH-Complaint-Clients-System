package com.cih.reclamation_system.backend.dto;
import lombok.Data;
import lombok.Getter;

import java.time.LocalDateTime;
@Data
@Getter
public class ReclamationAcceptResponse {
    private Long id;
    private String etat;
    private LocalDateTime acceptedAt;

    public ReclamationAcceptResponse(Long id, String etat, LocalDateTime acceptedAt) {
        this.id = id;
        this.etat = etat;
        this.acceptedAt = acceptedAt;
    }

}
