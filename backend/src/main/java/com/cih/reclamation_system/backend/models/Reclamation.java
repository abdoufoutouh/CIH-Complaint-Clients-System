
package com.cih.reclamation_system.backend.models;
import com.fasterxml.jackson.annotation.JsonBackReference;
import com.fasterxml.jackson.annotation.JsonIdentityInfo;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.ObjectIdGenerators;
import jakarta.persistence.*;
import lombok.Data;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;
import java.util.Date;
import java.time.ZoneId;
import java.time.Instant;

@Entity
@Data
@JsonIdentityInfo(
        generator = ObjectIdGenerators.PropertyGenerator.class,
        property = "id")
public class Reclamation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Enumerated(EnumType.STRING)
    private Etat etat;

    @Enumerated(EnumType.STRING)
    private Categorie categorie;

    @Enumerated(EnumType.STRING)
    private Priorite priorite;

    @CreationTimestamp
    @Temporal(TemporalType.TIMESTAMP)
    @Column(nullable = false, updatable = false)
    private Date date;

    @Temporal(TemporalType.TIMESTAMP)
    private Date dateResolution;

    private String tire;
    private String description;

    private String pieceJointe;
    private String lien;

    private LocalDateTime acceptedAt;

    private Long resolvedByAgentId;
    private LocalDateTime finalizedAt;

    private String refusalMessage;
    private LocalDateTime refusedAt;

    public Reclamation() {}

    @ManyToOne
    @JsonIgnoreProperties({"reclamations", "agents", "password"})
    private Client client;


    public Long getClientId() {
        return client != null ? client.getId() : null;
    }

    @ManyToOne
    @JoinColumn(name = "agent_id")
    @JsonIgnoreProperties({"reclamations", "clients", "password"})
    private Agent agent;

    @ManyToOne
    @JsonBackReference
    private Chatbot chatbot;
    @JsonIgnoreProperties({"reclamations"})


    @OneToOne(mappedBy = "reclamation")
    @JsonBackReference
    private Reponse reponse;

    @Column(name = "lastMessageAt")
    private LocalDateTime lastMessageAt;

    private int unreadForAgent = 0 ;

    private int unreadForClient = 0 ;

    @PrePersist
    private void ensureDefaults() {
        if (this.etat == null) {
            this.etat = Etat.EN_ATTENTE;
        }
        if (this.priorite == null) {
            if (this.categorie == Categorie.CarteBancaire) {
                this.priorite = Priorite.HAUTE;
            } else if (this.categorie == Categorie.Service_Client_Agence) {
                this.priorite = Priorite.MOYENNE;
            } else {
                this.priorite = Priorite.BASSE;
            }
        }
    }

    public void setDateResolution(LocalDateTime now) {
        if (now == null) {
            this.dateResolution = null;
        } else {
            Instant instant = now.atZone(ZoneId.systemDefault()).toInstant();
            this.dateResolution = Date.from(instant);
        }
    }

    public void setDateResolution(Date date) {
        this.dateResolution = date;
    }
}
