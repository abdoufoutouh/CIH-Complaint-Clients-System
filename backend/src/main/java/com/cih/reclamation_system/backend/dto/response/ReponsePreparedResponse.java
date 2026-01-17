package com.cih.reclamation_system.backend.dto.response;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class ReponsePreparedResponse {

    private Long id ;
    private Long idreclamation;
    private String subject;
    private LocalDateTime updatedAt;



}
