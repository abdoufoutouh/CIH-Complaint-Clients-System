package com.cih.reclamation_system.backend.models;

import com.fasterxml.jackson.annotation.JsonIdentityInfo;
import com.fasterxml.jackson.annotation.ObjectIdGenerators;
import jakarta.persistence.*;
import lombok.Data;

import java.util.ArrayList;
import java.util.Date;
import java.util.List;

@Entity
@Data
@JsonIdentityInfo(generator = ObjectIdGenerators.PropertyGenerator.class, property = "id")
public class Groupe {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String nom;

    @Temporal(TemporalType.TIMESTAMP)
    private Date date_creation;

   
    @OneToMany(mappedBy = "groupe")
    private List<Agent> agents = new ArrayList<>();


    @OneToMany(mappedBy = "groupe", cascade = CascadeType.ALL, orphanRemoval = false)
    private List<Category> categories = new ArrayList<>();


    public List<String> getCategoryCodes() {
        return categories.stream().map(Category::getCode).toList();
    }
}