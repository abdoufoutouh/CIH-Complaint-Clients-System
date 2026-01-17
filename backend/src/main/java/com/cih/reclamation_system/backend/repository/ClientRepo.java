package com.cih.reclamation_system.backend.repository;
import com.cih.reclamation_system.backend.models.Client;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ClientRepo extends JpaRepository<Client, Long > {
    Client findFirstByEmail(String email);
    Client findFirstByPersonalEmail(String personalEmail);
    Client findFirstByEmailIgnoreCase(String email);
    Client findFirstByPersonalEmailIgnoreCase(String personalEmail);
    List<Client> findAllByEmail(String email);
}
