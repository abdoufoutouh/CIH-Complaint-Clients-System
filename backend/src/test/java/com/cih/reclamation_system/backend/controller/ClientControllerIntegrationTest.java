package com.cih.reclamation_system.backend.controller;

import com.cih.reclamation_system.backend.dto.request.ReclamationSubmitDTO;
import com.cih.reclamation_system.backend.models.Categorie;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.jdbc.AutoConfigureTestDatabase;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.context.WebApplicationContext;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
@ActiveProfiles("test")
@Transactional
class ClientControllerIntegrationTest {

    @Autowired
    private WebApplicationContext webApplicationContext;


    @Autowired
    private ObjectMapper objectMapper;

    private MockMvc mockMvc;

    @Test
    void submitReclamation_ExceedDailyLimit_ShouldReturn429() throws Exception {
        mockMvc = MockMvcBuilders.webAppContextSetup(webApplicationContext).build();

        Long clientId = 1L; // Assuming client 1 exists in test data
        ReclamationSubmitDTO payload = new ReclamationSubmitDTO();
        payload.setClientId(clientId);
        payload.setCategorie(Categorie.CarteBancaire);
        payload.setTitre("Test Complaint");
        payload.setDescription("Test Description");

        // First 3 submissions should succeed
        for (int i = 0; i < 3; i++) {
            mockMvc.perform(post("/api/clients/{clientId}/reclamations/submit", clientId)
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(objectMapper.writeValueAsString(payload)))
                    .andExpect(status().isCreated());
        }

        // 4th submission should fail with 429
        mockMvc.perform(post("/api/clients/{clientId}/reclamations/submit", clientId)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(payload)))
                .andExpect(status().isTooManyRequests())
                .andExpect(jsonPath("$.error").value("DAILY_LIMIT_REACHED"))
                .andExpect(jsonPath("$.limit").value(3))
                .andExpect(jsonPath("$.retryAfterSeconds").exists())
                .andExpect(header().exists("Retry-After"));
    }
}
