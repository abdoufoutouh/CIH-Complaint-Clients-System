package com.cih.reclamation_system.backend.dto.response;

import com.cih.reclamation_system.backend.models.Categorie;
import com.cih.reclamation_system.backend.models.Etat;
import com.cih.reclamation_system.backend.models.Priorite;

import java.util.Date;

public class AdminReclamationDTO {

    private Long id;
    private String titre; // normalized from entity.tire
    private String description;
    private Categorie categorie;
    private Priorite priorite;
    private Etat etat;
    private Date date;
    private Date dateResolution;

    // Minimal client and agent info
    private ClientSummaryDTO client;
    private AgentSummaryDTO agent;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getTitre() { return titre; }
    public void setTitre(String titre) { this.titre = titre; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public Categorie getCategorie() { return categorie; }
    public void setCategorie(Categorie categorie) { this.categorie = categorie; }

    public Priorite getPriorite() { return priorite; }
    public void setPriorite(Priorite priorite) { this.priorite = priorite; }

    public Etat getEtat() { return etat; }
    public void setEtat(Etat etat) { this.etat = etat; }

    public Date getDate() { return date; }
    public void setDate(Date date) { this.date = date; }

    public Date getDateResolution() { return dateResolution; }
    public void setDateResolution(Date dateResolution) { this.dateResolution = dateResolution; }

    public ClientSummaryDTO getClient() { return client; }
    public void setClient(ClientSummaryDTO client) { this.client = client; }
    public AgentSummaryDTO getAgent() { return agent; }
    public void setAgent(AgentSummaryDTO agent) { this.agent = agent; }
}

