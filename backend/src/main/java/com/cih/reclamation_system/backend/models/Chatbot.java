package com.cih.reclamation_system.backend.models;
import jakarta.persistence.*;
import java.util.List;

@Entity
public class Chatbot {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id ;

    @OneToMany(mappedBy = "chatbot")
    private List<Reclamation> reclamations ;

}
