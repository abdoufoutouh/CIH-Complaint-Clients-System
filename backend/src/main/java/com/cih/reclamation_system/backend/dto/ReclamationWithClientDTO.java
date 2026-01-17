package com.cih.reclamation_system.backend.dto;

import com.cih.reclamation_system.backend.models.Etat;
import com.cih.reclamation_system.backend.models.Categorie;
import com.cih.reclamation_system.backend.models.Priorite;
import lombok.Data;

@Data
public class ReclamationWithClientDTO {
    private Long id;
    private Etat etat;
    private Categorie categorie;
    private Priorite priorite;
    private String tire;
    private String description;
    private String lien;
    private String pieceJointe;
    private String nomClient;
    private String prenomClient;
    private ReponseViewDTO reponse; // optional: present when resolved with a response


    public ReclamationWithClientDTO(Long id, Etat etat, Categorie categorie, Priorite priorite,
                                    String tire, String description, String lien, String pieceJointe,
                                    String nomClient, String prenomClient) {
        this.id = id;
        this.etat = etat;
        this.categorie = categorie;
        this.priorite = priorite;
        this.tire = tire;
        this.description = description;
        this.lien = lien;
        this.pieceJointe = pieceJointe;
        this.nomClient = nomClient;
        this.prenomClient = prenomClient;
    }



}
