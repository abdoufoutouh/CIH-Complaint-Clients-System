package com.cih.reclamation_system.backend.dto;

import com.cih.reclamation_system.backend.models.Disponibilite;
import com.cih.reclamation_system.backend.models.Role;
import com.cih.reclamation_system.backend.dto.response.GroupeLiteDTO;
import lombok.Data;

@Data
public class AgentDTO {
    private Long id;
    private String nom;
    private String prenom;
    private String adresse;
    private String telephone;
    private String email;
    private String profile_image_url;
    private Role role;
    private Disponibilite disponibilite;
    private Long groupeId;
    private String groupeNom;
    private GroupeLiteDTO groupe;
}
