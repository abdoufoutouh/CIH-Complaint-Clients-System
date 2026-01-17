package com.cih.reclamation_system.backend.dto.response;

public class ClientSummaryDTO {
    private Long id;
    private String nom;
    private String prenom;
    private String email;
    private String profile_image_url;
    private String telephone;
    private String adresse;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getNom() { return nom; }
    public void setNom(String nom) { this.nom = nom; }
    public String getPrenom() { return prenom; }
    public void setPrenom(String prenom) { this.prenom = prenom; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getProfile_image_url() { return profile_image_url; }
    public void setProfile_image_url(String profile_image_url) { this.profile_image_url = profile_image_url; }
    public String getTelephone() { return telephone; }
    public void setTelephone(String telephone) { this.telephone = telephone; }
    public String getAdresse() { return adresse; }
    public void setAdresse(String adresse) { this.adresse = adresse; }
}

