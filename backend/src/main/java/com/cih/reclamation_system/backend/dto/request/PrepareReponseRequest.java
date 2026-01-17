package com.cih.reclamation_system.backend.dto.request;
import lombok.Data;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Data
@Getter
@Setter
@NoArgsConstructor
public class PrepareReponseRequest {

    private String subject ;
    private String description ;
    private String attachmentUrl;
    private String attachmentFileName;

    private Boolean isFinal; // optional; defaults to false when null




}
