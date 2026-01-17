package com.cih.reclamation_system.backend.repository;
import com.cih.reclamation_system.backend.models.Reponse;
import org.springframework.data.repository.CrudRepository;
import org.springframework.stereotype.Repository;
import javax.swing.text.html.Option;
import java.util.Optional;
import org.springframework.data.jpa.repository.Query;
import java.util.List;


@Repository
public interface ReponseRepo extends CrudRepository<Reponse, Long> {

    Optional<Reponse> findByReclamation_Id(Long reclamationId);

    Optional<Reponse> findTopByReclamation_IdAndAgent_IdOrderByUpdatedAtDesc(Long reclamationId, Long agentId);

    boolean existsByReclamation_Id(Long reclamationId);

    @Query(value = """
        SELECT r.id as reclamation_id, 
               rep.subject, 
               rep.description, 
               rep.attachment_url, 
               rep.attachment_file_name, 
               rep.updated_at, 
               rep.is_read
        FROM reclamation r
        INNER JOIN reponse rep ON r.id = rep.reclamation_id
        WHERE r.client_id = ?1 
        AND r.etat = 'RESOLUE'
        AND rep.is_read = FALSE
        ORDER BY rep.updated_at DESC
        """, nativeQuery = true)
    List<Object[]> findUnreadResponsesForClient(Long clientId);
    
    @Query(value = """
        SELECT r.id as reclamation_id, 
               rep.subject, 
               rep.description, 
               rep.attachment_url, 
               rep.attachment_file_name, 
               rep.updated_at, 
               rep.is_read
        FROM reclamation r
        INNER JOIN reponse rep ON r.id = rep.reclamation_id
        WHERE r.client_id = ?1 
        AND r.etat = 'RESOLUE'
        ORDER BY rep.updated_at DESC
        """, nativeQuery = true)
    List<Object[]> findAllResponsesForClient(Long clientId);

}
