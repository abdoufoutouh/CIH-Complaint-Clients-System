package com.cih.reclamation_system.backend.models;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Objects;

@Entity
@Getter @Setter
@NoArgsConstructor
@Data
@Table(name = "client")
public class Client {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank @Size(min = 2, max = 80)
    private String nom;

    @NotBlank @Size(min = 2, max = 80)
    private String prenom;

    @Size(max = 180)
    private String adresse;

    @Size(max = 30)
    private String telephone;

    @Email @NotBlank @Size(max = 120)
    private String email;

    @JsonIgnore
    @NotBlank @Size(min = 6, max = 120)
    private String password;
    
    @Column(name = "profile_image_url", length = 255)
    private String profile_image_url;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private Role role = Role.CLIENT;

    @OneToMany(mappedBy = "client", fetch = FetchType.LAZY)
    @JsonIgnore
    private List<Reclamation> reclamations;

    // Optionnel si l'entité Admin existe dans ton projet
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "admin_id")
    private Admin admin;

    @CreationTimestamp
    private LocalDateTime createdAt;

    @Email @NotBlank @Size(max = 120)
    @Column(name = "personal_email")
    private String personalEmail;

    // equals/hashCode sur id uniquement
    @Override public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof Client)) return false;
        Client other = (Client) o;
        return Objects.equals(id, other.id);
    }
    @Override public int hashCode() { return Objects.hash(id); }
}
