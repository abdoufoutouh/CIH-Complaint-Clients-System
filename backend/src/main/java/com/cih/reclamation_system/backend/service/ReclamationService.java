package com.cih.reclamation_system.backend.service;
import com.cih.reclamation_system.backend.dto.ComplaintHistoryDTO;
import com.cih.reclamation_system.backend.dto.MonthlyStatDTO;
import com.cih.reclamation_system.backend.dto.PaginatedResponseDTO;
import com.cih.reclamation_system.backend.dto.ReclamationWithClientDTO;
import com.cih.reclamation_system.backend.dto.request.ReclamationSubmitDTO;
import com.cih.reclamation_system.backend.dto.response.ReclamationnDTO;
import com.cih.reclamation_system.backend.models.*;
import io.micrometer.common.lang.Nullable;
import org.springframework.web.multipart.MultipartFile;

import java.util.Date;
import java.util.List;


public interface ReclamationService {

    List<Reclamation> getReclamationsByAgent(Long agentId);

    List<Reclamation> getReclamationsByClient(Long clientId);

    List<Reclamation> getReclamationsByEtat(Etat etat);

    List<Reclamation> getReclamationByPriorite(Priorite priorite);

    ReclamationWithClientDTO getReclamationWithClient(Long clientId, Long reclamationId);

    List<MonthlyStatDTO> getMonthlyResolvedStatsByAgent(Long agentId);

    List<Reclamation> getReclamationByCategorie(Categorie categorie);

    List<Reclamation> getHistoriqueParAgent(Long agentId);

    // Nouvelle méthode pour récupérer les réclamations actives d'un client
    List<Reclamation> getActiveReclamationsByClient(Long clientId);


    // Service de submitReclamation affecting to the proper agent  & Handle file upload
    ReclamationnDTO submitReclamation(ReclamationSubmitDTO payload, @Nullable MultipartFile file);

    // Get complaint history for a client with pagination and filters
    PaginatedResponseDTO<ComplaintHistoryDTO> getComplaintHistory(
            Long clientId, 
            Etat status, 
            Date startDate, 
            Date endDate, 
            String search, 
            int page, 
            int size);

    Reclamation refuseReclamation(Long reclamationId, Long agentId, String message);

    Reclamation acceptReclamation(Long reclamationId, Long agentId);

    Reponse prepareResponse(Long reclamationId, Long agentId, String subject, String description,
                         @Nullable String attachmentUrl, @Nullable String attachmentFileName,
                         @Nullable Boolean isFinal) ;


    // Fetch responses for a given client's complaints (RESOLUE & EN_COURS)
    java.util.List<com.cih.reclamation_system.backend.dto.ReclamationResponseDTO> getResponsesForClient(Long clientId, boolean includeRead);

    // Messaging API
    Message sendMessage(
            Long reclamationId,
            Long senderId,
            senderType st,
            String subject,
            String body,
            @Nullable String attachmentUrl,
            @Nullable String attachmentFileName
    );

    List<com.cih.reclamation_system.backend.dto.MessageViewDTO> listMessages(
            Long reclamationId,
            Long requesterId,
            senderType requesterType
    );

    List<com.cih.reclamation_system.backend.dto.MessageViewDTO> getAgentInbox(Long agentId);

    List<com.cih.reclamation_system.backend.dto.MessageViewDTO> getAgentUnreadMessages(Long agentId);

    void markMessageAsReadByAgent(Long messageId, Long agentId);
}