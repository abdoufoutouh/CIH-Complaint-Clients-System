package com.cih.reclamation_system.backend.dto.response;

public class AgentLiteDTO {
    private Long id;
    private String nom;
    private String prenom;

    public AgentLiteDTO() {}
    public AgentLiteDTO(Long id, String nom, String prenom) {
        this.id = id; this.nom = nom; this.prenom = prenom;
    }
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getNom() { return nom; }
    public void setNom(String nom) { this.nom = nom; }
    public String getPrenom() { return prenom; }
    public void setPrenom(String prenom) { this.prenom = prenom; }
}

