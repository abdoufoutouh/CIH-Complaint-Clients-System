package com.cih.reclamation_system.backend.dto.response;

import com.cih.reclamation_system.backend.models.Categorie;
import com.cih.reclamation_system.backend.models.Etat;
import com.cih.reclamation_system.backend.models.Priorite;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.springframework.lang.Nullable;

import java.util.Date;

@Getter
@Setter
@NoArgsConstructor
public class ReclamationnDTO {

    private Long id;
    private String titre;
    private String description;
    private Categorie categorie;
    private Priorite priorite;
    private Etat etat;
    private AgentSummaryDTO agent; // will be set in our flow
    private Long clientId;
    private String pieceJointe; // nullable
    private Date date;
    private String lien;
}
