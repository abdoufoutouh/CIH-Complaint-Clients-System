package com.cih.reclamation_system.backend.repository;
import com.cih.reclamation_system.backend.models.*;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Collection;
import java.util.Date;
import java.util.List;
import java.util.Optional;
import java.time.Instant;

@Repository
public interface ReclamationRepo extends JpaRepository<Reclamation, Long> {
    @EntityGraph(attributePaths = {"agent", "agent.groupe", "client"})
    List<Reclamation> findAll();

    @Query("SELECT DISTINCT r FROM Reclamation r LEFT JOIN FETCH r.client WHERE r.agent.id = :agentId")
    List<Reclamation> findByAgentId(@Param("agentId") Long agentId);

    @Query("SELECT DISTINCT r FROM Reclamation r LEFT JOIN FETCH r.agent WHERE r.client.id = :clientId")
    List<Reclamation> findByClientId(@Param("clientId") Long clientId);

    List<Reclamation>findByEtat(Etat etat);

    List<Reclamation> findByPriorite(Priorite priorite);

    List<Reclamation>findReclamationByCategorie(Categorie categorie);

    @Query("SELECT r FROM Reclamation r WHERE r.id = :reclamationId AND r.client.id = :clientId")
    Optional<Reclamation> findByClientIdAndReclamationId(@Param("clientId") Long clientId,
                                                         @Param("reclamationId") Long reclamationId);

    @Query("SELECT r FROM Reclamation r LEFT JOIN FETCH r.reponse WHERE r.id = :reclamationId AND r.client.id = :clientId")
    Optional<Reclamation> findByClientIdAndReclamationIdWithResponse(@Param("clientId") Long clientId,
                                                                   @Param("reclamationId") Long reclamationId);


    @Query(value = "SELECT DATE_FORMAT(r.date_resolution, '%Y-%m') AS month, COUNT(*) AS count " +
            "FROM reclamation r " +
            "WHERE r.agent_id = :agentId AND r.etat = 'RESOLUE' " +
            "GROUP BY month " +
            "ORDER BY month", nativeQuery = true)
    List<Object[]> getMonthlyResolvedStatsByAgent(@Param("agentId") Long agentId);



    @Query("SELECT DISTINCT r FROM Reclamation r LEFT JOIN FETCH r.client LEFT JOIN FETCH r.reponse WHERE r.agent.id = :agentId AND r.etat IN ('RESOLUE', 'REFUSER') ORDER BY r.date DESC")
    List<Reclamation> findHistoriqueByAgentIdAndEtatIn(@Param("agentId") Long agentId);

    // Nouvelle méthode pour récupérer les réclamations actives d'un client
    @Query("SELECT DISTINCT r FROM Reclamation r LEFT JOIN FETCH r.agent WHERE r.client.id = :clientId AND r.etat IN ('EN_ATTENTE', 'EN_COURS') ORDER BY r.date DESC")
    List<Reclamation> findActiveReclamationsByClientId(@Param("clientId") Long clientId);

    // Method to count active reclamations by agent (excluding resolved ones)
    @Query("SELECT COUNT(r) FROM Reclamation r WHERE r.agent = :agent AND r.etat != :etat")
    long countByAgentAndEtatNot(@Param("agent") Agent agent, @Param("etat") String etat);

    long countByAgentIdAndEtatIn(Long agentId, Collection<Etat> etats);

    long countByAgentIdAndPrioriteAndEtatIn(Long agentId, Priorite priorite, Collection<Etat> etats);

    // Method for complaint history with pagination and filters
    @Query("SELECT r FROM Reclamation r WHERE r.client.id = :clientId " +
           "AND r.etat IN ('RESOLUE', 'REFUSER') " +
           "AND (:status IS NULL OR r.etat = :status) " +
           "AND (:startDate IS NULL OR r.dateResolution >= :startDate) " +
           "AND (:endDate IS NULL OR r.dateResolution <= :endDate) " +
           "AND (:search IS NULL OR LOWER(r.tire) LIKE LOWER(CONCAT('%', :search, '%')) " +
           "OR LOWER(CONCAT('REC-', r.id)) LIKE LOWER(CONCAT('%', :search, '%'))) " +
           "ORDER BY r.dateResolution DESC")
    List<Reclamation> findComplaintHistoryByClientId(
            @Param("clientId") Long clientId,
            @Param("status") Etat status,
            @Param("startDate") Date startDate,
            @Param("endDate") Date endDate,
            @Param("search") String search,
            org.springframework.data.domain.Pageable pageable);

    // Count method for pagination
    @Query("SELECT COUNT(r) FROM Reclamation r WHERE r.client.id = :clientId " +
           "AND r.etat IN ('RESOLUE', 'REFUSER') " +
           "AND (:status IS NULL OR r.etat = :status) " +
           "AND (:startDate IS NULL OR r.dateResolution >= :startDate) " +
           "AND (:endDate IS NULL OR r.dateResolution <= :endDate) " +
           "AND (:search IS NULL OR LOWER(r.tire) LIKE LOWER(CONCAT('%', :search, '%')) " +
           "OR LOWER(CONCAT('REC-', r.id)) LIKE LOWER(CONCAT('%', :search, '%')))")
    long countComplaintHistoryByClientId(
            @Param("clientId") Long clientId,
            @Param("status") Etat status,
            @Param("startDate") Date startDate,
            @Param("endDate") Date endDate,
            @Param("search") String search);


    Optional<Reclamation> findByIdAndAgent_Id(Long id, Long agentId);


    // Count complaints submitted by a client within a time window (inclusive)
    @Query("SELECT COUNT(r) FROM Reclamation r WHERE r.client.id = :clientId AND r.date >= :start AND r.date < :end")
    long countByClientIdAndDateBetween(@Param("clientId") Long clientId,
                                       @Param("start") Date start,
                                       @Param("end") Date end);





}
