package com.cih.reclamation_system.backend.repository;
import com.cih.reclamation_system.backend.models.Agent;
import com.cih.reclamation_system.backend.models.Disponibilite;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface AgentRepo extends JpaRepository<Agent, Long > {

    Agent findFirstByEmail(String email);
    List<Agent> findAllByEmail(String email);
    Optional<Agent> findByEmail(String email);
    Optional<Agent> findByEmailIgnoreCase(String email);
    List<Agent> findByGroupeIdAndDisponibilite(Long groupeId, Disponibilite disponibilite);

    List<Agent> findByGroupeId(Long groupeId);

    @EntityGraph(attributePaths = {"groupe"})
    List<Agent> findAll();

    @EntityGraph(attributePaths = {"groupe"})
    List<Agent> findAllBy();

}
