package com.cih.reclamation_system.backend.models;
import io.micrometer.common.lang.Nullable;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

import java.time.LocalDateTime;

@Entity
@Data
public class Reponse {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne
    private Reclamation reclamation;


    @ManyToOne
    private Agent agent;

    @Column(nullable = false , length = 100)
    private String subject;

    @Column(nullable = false , length = 2000 )
    private String description;

    @Nullable
    private  String attachmentUrl ;

    @Nullable
    private  String attachmentFileName;

    private LocalDateTime createdAt ;

    private LocalDateTime updatedAt ;

    @Column(nullable = false, columnDefinition = "BOOLEAN DEFAULT FALSE")
    private Boolean isRead = false;


    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }

    public boolean isRead() {
        return false ;
    }
}

