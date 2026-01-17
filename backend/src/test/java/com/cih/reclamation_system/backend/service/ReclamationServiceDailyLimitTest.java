package com.cih.reclamation_system.backend.service;

import com.cih.reclamation_system.backend.config.ComplaintLimitProperties;
import com.cih.reclamation_system.backend.dto.request.ReclamationSubmitDTO;
import com.cih.reclamation_system.backend.exception.DailyLimitExceededException;
import com.cih.reclamation_system.backend.models.*;
import com.cih.reclamation_system.backend.repository.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;

import java.util.Date;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

public class ReclamationServiceDailyLimitTest {

    private ReclamationRepo reclamationRepo;
    private AgentRepo agentRepo;
    private GroupeRepo groupeRepo;
    private ClientRepo clientRepo;
    private ReponseRepo reponseRepo;
    private CategoryRepository categoryRepo;
    private MessageRepo messageRepo;
    private EmailService emailService;
    private MinioService minioService;
    private ComplaintLimitProperties complaintLimitProperties;

    private ReclamationServiceImpl service;

    @BeforeEach
    void setup() {
        reclamationRepo = mock(ReclamationRepo.class);
        agentRepo = mock(AgentRepo.class);
        groupeRepo = mock(GroupeRepo.class);
        clientRepo = mock(ClientRepo.class);
        reponseRepo = mock(ReponseRepo.class);
        categoryRepo = mock(CategoryRepository.class);
        messageRepo = mock(MessageRepo.class);
        emailService = mock(EmailService.class);
        minioService = mock(MinioService.class);
        complaintLimitProperties = new ComplaintLimitProperties();
        complaintLimitProperties.setPerClientPerDay(3);

        service = new ReclamationServiceImpl(
                reclamationRepo, agentRepo, groupeRepo, clientRepo, reponseRepo,
                categoryRepo, messageRepo, emailService
        );
    }

    @Test
    void fourthSubmissionInSameDayShouldFailWithDailyLimitExceeded() {
        Long clientId = 100L;

        Client client = new Client();
        client.setId(clientId);

        when(clientRepo.findById(clientId)).thenReturn(Optional.of(client));

        Category cat = new Category();
        Groupe grp = new Groupe();
        grp.setId(1L);
        cat.setGroupe(grp);
        when(categoryRepo.findByCodeIgnoreCase(anyString())).thenReturn(Optional.of(cat));

        Agent agent = new Agent();
        agent.setId(5L);
        when(agentRepo.findByGroupeIdAndDisponibilite(eq(grp.getId()), eq(Disponibilite.DISPONIBLE)))
                .thenReturn(java.util.List.of(agent));
        when(reclamationRepo.countByAgentIdAndEtatIn(anyLong(), any())).thenReturn(0L);
        when(reclamationRepo.countByAgentIdAndPrioriteAndEtatIn(anyLong(), any(), any())).thenReturn(0L);

        // Simulate 3 already created today
        when(reclamationRepo.countByClientIdAndDateBetween(anyLong(), any(Date.class), any(Date.class)))
                .thenReturn(3L);

        ReclamationSubmitDTO dto = new ReclamationSubmitDTO();
        dto.setClientId(clientId);
        dto.setCategorie(Categorie.CarteBancaire);
        dto.setTitre("Test");
        dto.setDescription("Desc");

        assertThrows(DailyLimitExceededException.class, () -> service.submitReclamation(dto, null));
    }
}


