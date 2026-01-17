package com.cih.reclamation_system.backend.dto;
import com.cih.reclamation_system.backend.models.Priorite;

public class UpdateReclamationDTO {
    private Priorite priorite;
    private String description;
    private String lien;

    public Priorite getPriorite() {
        return priorite;
    }
    public void setPriorite(Priorite priorite) {
        this.priorite = priorite;
    }
    public String getDescription() {
        return description;
    }
    public void setDescription(String description) {
        this.description = description;
    }
    public String getLien() {
        return lien;
    }
    public void setLien(String lien) {
        this.lien = lien;
    }
} 