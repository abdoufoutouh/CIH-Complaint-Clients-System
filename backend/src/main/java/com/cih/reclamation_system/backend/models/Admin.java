package com.cih.reclamation_system.backend.models;
import jakarta.persistence.*;
import lombok.Data;
import java.util.List;
@Data
@Entity
public class Admin {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private long  id;
    private String nom ;
    private String prenom ;
    private String adresse ;
    private String email ;
    private String password ;
    private String profile_image_url ;
    private String telephone ;

    @Enumerated(EnumType.STRING)
    private Role role ;

    public Admin() {}

    @OneToMany(mappedBy="admin")
    private List<Client> clients ;


}
