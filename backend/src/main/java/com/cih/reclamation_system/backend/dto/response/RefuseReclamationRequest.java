package com.cih.reclamation_system.backend.dto.response;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class RefuseReclamationRequest {

    @Size(max = 500)
    private String message;

    public RefuseReclamationRequest() {}

    public RefuseReclamationRequest(String message) {
        this.message = message;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }
}
