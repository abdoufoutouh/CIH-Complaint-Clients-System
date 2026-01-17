package com.cih.reclamation_system.backend.dto.request;
import com.cih.reclamation_system.backend.models.Categorie;
import com.cih.reclamation_system.backend.models.Priorite;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;


@Data
@Getter @Setter @NoArgsConstructor
public class ReclamationSubmitDTO {
    @NotBlank
    private String titre;

    @NotBlank
    private String description;

    @NotNull
    private Categorie categorie;

    @NotNull
    private Long clientId;

    private String lien; // optional
    private Priorite priorite;

}
