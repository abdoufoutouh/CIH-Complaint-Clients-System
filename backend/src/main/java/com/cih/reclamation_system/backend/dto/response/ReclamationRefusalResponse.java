package com.cih.reclamation_system.backend.dto.response;
import java.time.LocalDateTime;

public class ReclamationRefusalResponse {
    private Long id;
    private String etat;
    private LocalDateTime refusedAt;
    private String refusalMessage;

    public ReclamationRefusalResponse(Long id, String etat, LocalDateTime refusedAt , String refusalMessage) {
        this.id = id;
        this.etat = etat;
        this.refusedAt = refusedAt;
        this.refusalMessage = refusalMessage;

    }

    public Long getId() {
        return id;
    }

    public String getEtat() {
        return etat;
    }

    public LocalDateTime getRefusedAt() {
        return refusedAt;
    }

    public String getRefusalMessage() {
        return refusalMessage;
    }
}
