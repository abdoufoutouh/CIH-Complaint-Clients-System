package com.cih.reclamation_system.backend.repository;

import com.cih.reclamation_system.backend.models.Message;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.CrudRepository;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface MessageRepo extends CrudRepository<Message, Long> {
    List<Message> findByReclamation_IdOrderByCreatedAtAsc(Long reclamationId);
    long countByReclamation_IdAndReadByAgentFalse(Long reclamationId);
    long countByReclamation_IdAndReadByClientFalse(Long reclamationId);
    Optional<Message> findTop1ByReclamation_IdOrderByCreatedAtDesc(Long reclamationId);

    List<Message> findByReclamation_Agent_IdOrderByCreatedAtDesc(Long agentId);

    @Modifying
    @Query("UPDATE Message m SET m.readByAgent = true WHERE m.id = :messageId")
    void markAsReadByAgent(@Param("messageId") Long messageId);

    @Query("SELECT m FROM Message m WHERE m.reclamation.agent.id = :agentId AND m.readByAgent = false ORDER BY m.createdAt DESC")
    List<Message> findUnreadByReclamation_Agent_IdOrderByCreatedAtDesc(@Param("agentId") Long agentId);
}
