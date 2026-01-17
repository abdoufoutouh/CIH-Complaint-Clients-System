package com.cih.reclamation_system.backend.dto;

import com.cih.reclamation_system.backend.models.Categorie;
import com.cih.reclamation_system.backend.models.Etat;
import com.fasterxml.jackson.annotation.JsonFormat;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Date;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ComplaintHistoryDTO {
    private Long id;
    private String reference;
    private String title;
    private Categorie category;
    private Etat status;
    
    @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss")
    private Date closedDate;
}
