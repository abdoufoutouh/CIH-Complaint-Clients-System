package com.cih.reclamation_system.backend.dto.response;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor
public class AgentSummaryDTO {
    private Long id;
    private String nom;
    private String prenom;
    private String profile_image_url;
    private GroupeLiteDTO groupe;
    private String email;
    private String telephone;
    private String disponibilite;
}
