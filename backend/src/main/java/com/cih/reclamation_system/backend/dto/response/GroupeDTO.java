package com.cih.reclamation_system.backend.dto.response;

import java.util.ArrayList;
import java.util.List;

public class GroupeDTO {
    private Long id;
    private String nom;
    private List<String> categories = new ArrayList<>();
    private List<AgentLiteDTO> agents = new ArrayList<>();

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getNom() { return nom; }
    public void setNom(String nom) { this.nom = nom; }
    public List<String> getCategories() { return categories; }
    public void setCategories(List<String> categories) { this.categories = categories; }
    public List<AgentLiteDTO> getAgents() { return agents; }
    public void setAgents(List<AgentLiteDTO> agents) { this.agents = agents; }
}

