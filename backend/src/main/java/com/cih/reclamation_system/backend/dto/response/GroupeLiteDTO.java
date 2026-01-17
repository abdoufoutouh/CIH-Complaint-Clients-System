package com.cih.reclamation_system.backend.dto.response;

public class GroupeLiteDTO {
    private Long id;
    private String nom;

    public GroupeLiteDTO() {}
    public GroupeLiteDTO(Long id, String nom) {
        this.id = id; this.nom = nom;
    }
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getNom() { return nom; }
    public void setNom(String nom) { this.nom = nom; }
}

