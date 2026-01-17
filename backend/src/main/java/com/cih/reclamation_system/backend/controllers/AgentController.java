package com.cih.reclamation_system.backend.controllers;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import com.cih.reclamation_system.backend.dto.ReclamationAcceptResponse;
import com.cih.reclamation_system.backend.dto.request.PrepareReponseRequest;
import com.cih.reclamation_system.backend.dto.response.ReclamationRefusalResponse;
import com.cih.reclamation_system.backend.dto.response.RefuseReclamationRequest;
import com.cih.reclamation_system.backend.dto.response.ReponsePreparedResponse;
import com.cih.reclamation_system.backend.models.*;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.http.MediaType;
import java.io.IOException;

import com.cih.reclamation_system.backend.dto.MonthlyStatDTO;
import com.cih.reclamation_system.backend.dto.AgentDTO;
import com.cih.reclamation_system.backend.dto.ReclamationWithClientDTO;
import com.cih.reclamation_system.backend.repository.AgentRepo;
import com.cih.reclamation_system.backend.service.ReclamationService;
import com.fasterxml.jackson.annotation.JsonInclude;

@RestController
@RequestMapping("/api/agents")
public class AgentController {

    @Autowired
    private ReclamationService reclamationService;

    @Autowired
    private AgentRepo agentRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired(required = false)
    private com.cih.reclamation_system.backend.service.MinioService minioService;

    @GetMapping("/reclamations/{id}")
    @JsonInclude(JsonInclude.Include.NON_NULL)
    public List<Reclamation> getReclamations(@PathVariable Long id) {
        return reclamationService.getReclamationsByAgent(id);
    }

    // @GetMapping("/{id}/stats")
    // @JsonInclude(JsonInclude.Include.NON_NULL)
    // public Map<String, Long> getComplaintStats(@PathVariable Long id) {
    //     return reclamationService.getComplaintStatsByAgent(id);
    // }

    @GetMapping("/filtrer-par-etat")
    @JsonInclude(JsonInclude.Include.NON_NULL)
    public List<Reclamation> getReclamationsByEtat(@RequestParam Etat etat) {
        return reclamationService.getReclamationsByEtat(etat);
    }

    @GetMapping("/filter-par-priorite")
    @JsonInclude(JsonInclude.Include.NON_NULL)
    public List<Reclamation> getReclamationsByPriorite(@RequestParam Priorite priorite) {
        return reclamationService.getReclamationByPriorite(priorite);
    }

    // Upload agent profile photo to MinIO and update profile_image_url
    @PostMapping(value = "/{agentId}/profile-photo", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Map<String, String>> uploadProfilePhoto(
            @PathVariable Long agentId,
            @RequestParam("file") MultipartFile file
    ) {
        try {
            Agent agent = agentRepository.findById(agentId).orElse(null);
            if (agent == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(Map.of("error", "Agent not found"));
            }

            if (file == null || file.isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of("error", "Empty file"));
            }

            String contentType = file.getContentType();
            if (contentType == null ||
                    !(contentType.equals("image/jpeg") || contentType.equals("image/png") || contentType.equals("image/webp"))) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body(Map.of("error", "Only JPEG, PNG or WebP are allowed"));
            }

            if (minioService == null) {
                return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                        .body(Map.of("error", "MinIO not configured"));
            }

            String key = minioService.uploadFile(file, "profiles/agent-" + agent.getId());
            agent.setProfile_image_url(key);
            agentRepository.save(agent);

            String url = minioService.getPresignedUrl(key);
            return ResponseEntity.ok(Map.of(
                    "message", "Photo de profil mise à jour avec succès",
                    "fileName", key,
                    "downloadUrl", url
            ));
        } catch (IOException e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Erreur lors de l’upload de la photo"));
        }
    }
    @GetMapping("/filter-par-categorie")
    @JsonInclude(JsonInclude.Include.NON_NULL)
    public List<Reclamation> getReclamationByCategorie(@RequestParam Categorie categorie) {
        return reclamationService.getReclamationByCategorie(categorie);
    }
    @GetMapping("/{id}/historique")
    public ResponseEntity<List<Reclamation>> getHistoriqueByAgent(@PathVariable Long id) {
        List<Reclamation> historiques = reclamationService.getHistoriqueParAgent(id);
        return ResponseEntity.ok(historiques);
    }
    @GetMapping("/reclamations/{id}/filter")
    @JsonInclude(JsonInclude.Include.NON_NULL)
    public List<Reclamation> getFilteredReclamations(
            @PathVariable Long id,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Etat etat,
            @RequestParam(required = false) Priorite priorite,
            @RequestParam(required = false) Categorie categorie) {
        

        List<Reclamation> allReclamations = reclamationService.getReclamationsByAgent(id);

        return allReclamations.stream()
                .filter(reclamation -> {
                    // Filtre par recherche textuelle
                    if (search != null && !search.trim().isEmpty()) {
                        String searchLower = search.toLowerCase();
                                                boolean matchesSearch = (reclamation.getTire() != null &&
                                               reclamation.getTire().toLowerCase().contains(searchLower)) ||
                                              (reclamation.getDescription() != null && 
                                               reclamation.getDescription().toLowerCase().contains(searchLower));
                        if (!matchesSearch) return false;
                    }
                    // Filtre par état
                    if (etat != null && reclamation.getEtat() != etat) {
                        return false;
                    }
                    // Filtre par priorité
                    if (priorite != null && reclamation.getPriorite() != priorite)
                    {
                        return false;
                    }
                    // Filtre par catégorie
                    if (categorie != null && reclamation.getCategorie() != categorie) {
                        return false;
                    }
                    return true;
                })
                .collect(java.util.stream.Collectors.toList());
    }
    @GetMapping("/{clientId}/reclamations/{reclamationId}")
    public ResponseEntity<ReclamationWithClientDTO> getReclamationDetails(
            @PathVariable Long clientId,
            @PathVariable Long reclamationId) {

        ReclamationWithClientDTO dto = reclamationService.getReclamationWithClient(clientId, reclamationId);

        if (dto == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(null);
        }

        return ResponseEntity.ok(dto);
    }

    @GetMapping("/{agentId}/stats/monthly-resolved")
    public ResponseEntity<List <MonthlyStatDTO>> getMonthlyStats(@PathVariable Long agentId) {
        List<MonthlyStatDTO> stats = reclamationService.getMonthlyResolvedStatsByAgent(agentId);
        return ResponseEntity.ok(stats);
    }

    // Get agent profile by ID
    @GetMapping("/{agentId}")
    public ResponseEntity<AgentDTO> getAgentProfile(@PathVariable Long agentId) {
        try {
            Agent agent = agentRepository.findById(agentId).orElse(null);
            if (agent == null) {
                return ResponseEntity.notFound().build();
            }
            AgentDTO dto = new AgentDTO();
            dto.setId(agent.getId());
            dto.setNom(agent.getNom());
            dto.setPrenom(agent.getPrenom());
            dto.setAdresse(agent.getAdresse());
            dto.setTelephone(agent.getTelephone());
            dto.setEmail(agent.getEmail());
            dto.setProfile_image_url(agent.getProfile_image_url());
            dto.setRole(agent.getRole());
            dto.setDisponibilite(agent.getDisponibilite());
            if (agent.getGroupe() != null) {
                dto.setGroupeId(agent.getGroupe().getId());
                dto.setGroupeNom(agent.getGroupe().getNom());
            }
            return ResponseEntity.ok(dto);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    // Toggle agent availability
    @PutMapping("/{agentId}/toggle-disponibilite")
    public ResponseEntity<AgentDTO> toggleDisponibilite(@PathVariable Long agentId) {
        try {
            Agent agent = agentRepository.findById(agentId).orElse(null);
            if (agent == null) {
                return ResponseEntity.notFound().build();
            }
            
            // Toggle between DISPONIBLE and OCCUPE
            if (agent.getDisponibilite() == Disponibilite.DISPONIBLE) {
                agent.setDisponibilite(Disponibilite.OCCUPE);
            } else {
                agent.setDisponibilite(Disponibilite.DISPONIBLE);
            }
            
            Agent savedAgent = agentRepository.save(agent);
            AgentDTO dto = new AgentDTO();
            dto.setId(savedAgent.getId());
            dto.setNom(savedAgent.getNom());
            dto.setPrenom(savedAgent.getPrenom());
            dto.setAdresse(savedAgent.getAdresse());
            dto.setTelephone(savedAgent.getTelephone());
            dto.setEmail(savedAgent.getEmail());
            dto.setProfile_image_url(savedAgent.getProfile_image_url());
            dto.setRole(savedAgent.getRole());
            dto.setDisponibilite(savedAgent.getDisponibilite());
            return ResponseEntity.ok(dto);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    // Change password endpoint
    @PutMapping("/{agentId}/change-password")
    public ResponseEntity<Map<String, String>> changePassword(
            @PathVariable Long agentId,
            @RequestBody Map<String, String> request) {
        
        try {
            String currentPassword = request.get("currentPassword");
            String newPassword = request.get("newPassword");
            
            if (currentPassword == null || newPassword == null) {
                Map<String, String> response = new HashMap<>();
                response.put("message", "Current password and new password are required");
                return ResponseEntity.badRequest().body(response);
            }
            
            Agent agent = agentRepository.findById(agentId).orElse(null);
            if (agent == null) {
                Map<String, String> response = new HashMap<>();
                response.put("message", "Agent not found");
                return ResponseEntity.notFound().build();
            }
            
            // Verify current password
            if (!passwordEncoder.matches(currentPassword, agent.getPassword())) {
                Map<String, String> response = new HashMap<>();
                response.put("message", "Current password is incorrect");
                return ResponseEntity.badRequest().body(response);
            }
            
            // Validate new password
            if (newPassword.length() < 8) {
                Map<String, String> response = new HashMap<>();
                response.put("message", "New password must be at least 8 characters long");
                return ResponseEntity.badRequest().body(response);
            }
            
            // Check if new password is different from current
            if (passwordEncoder.matches(newPassword, agent.getPassword())) {
                Map<String, String> response = new HashMap<>();
                response.put("message", "New password must be different from current password");
                return ResponseEntity.badRequest().body(response);
            }
            
            // Update password
            agent.setPassword(passwordEncoder.encode(newPassword));
            agentRepository.save(agent);
            
            Map<String, String> response = new HashMap<>();
            response.put("message", "Password changed successfully");
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            Map<String, String> response = new HashMap<>();
            response.put("message", "Error changing password");
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    // Update agent profile
    @PutMapping("/{agentId}/profile")
    public ResponseEntity<AgentDTO> updateProfile(
            @PathVariable Long agentId,
            @RequestBody Agent updatedAgent) {
        
        try {
            Agent agent = agentRepository.findById(agentId).orElse(null);
            if (agent == null) {
                return ResponseEntity.notFound().build();
            }
            
            // Update allowed fields only
            if (updatedAgent.getNom() != null) {
                agent.setNom(updatedAgent.getNom());
            }
            if (updatedAgent.getPrenom() != null) {
                agent.setPrenom(updatedAgent.getPrenom());
            }
            if (updatedAgent.getEmail() != null) {
                agent.setEmail(updatedAgent.getEmail());
            }
            if (updatedAgent.getTelephone() != null) {
                agent.setTelephone(updatedAgent.getTelephone());
            }
            if (updatedAgent.getAdresse() != null) {
                agent.setAdresse(updatedAgent.getAdresse());
            }
            if (updatedAgent.getProfile_image_url() != null) {
                agent.setProfile_image_url(updatedAgent.getProfile_image_url());
            }
            
            Agent savedAgent = agentRepository.save(agent);
            AgentDTO dto = new AgentDTO();
            dto.setId(savedAgent.getId());
            dto.setNom(savedAgent.getNom());
            dto.setPrenom(savedAgent.getPrenom());
            dto.setAdresse(savedAgent.getAdresse());
            dto.setTelephone(savedAgent.getTelephone());
            dto.setEmail(savedAgent.getEmail());
            dto.setProfile_image_url(savedAgent.getProfile_image_url());
            dto.setRole(savedAgent.getRole());
            dto.setDisponibilite(savedAgent.getDisponibilite());
            return ResponseEntity.ok(dto);
            
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @PostMapping("/reclamations/{id}/refuse")
    public ResponseEntity<ReclamationRefusalResponse> refuseReclamation(
            @PathVariable Long id,
            @Valid @RequestBody RefuseReclamationRequest body,
            @RequestHeader(name = "X-Agent-Id", required = true) String agentIdHeader) {

        Long agentId = parseAgentId(agentIdHeader);
        Reclamation r = reclamationService.refuseReclamation(id, agentId, body.getMessage());
        ReclamationRefusalResponse resp =
                new ReclamationRefusalResponse(r.getId(), r.getEtat().name(), r.getRefusedAt() , r.getRefusalMessage());
        return ResponseEntity.ok(resp);
    }



    private Long parseAgentId(String header) {
        try {
            return Long.valueOf(header);
        } catch (Exception e) {
            throw new IllegalArgumentException("X-Agent-Id invalide");
        }
    }
    @ExceptionHandler(IllegalArgumentException.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public String handleBadHeader(IllegalArgumentException ex) {
        return ex.getMessage();
    }


    @PostMapping("/reclamations/{id}/accept")
    public ResponseEntity<ReclamationAcceptResponse> acceptReclamation(
            @PathVariable Long id,
            @RequestHeader(name = "X-Agent-Id", required = true) String agentIdHeader) {

        Long agentId;
        try {
            agentId = Long.valueOf(agentIdHeader);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }

        Reclamation r = reclamationService.acceptReclamation(id, agentId);

        ReclamationAcceptResponse resp = new ReclamationAcceptResponse(
                r.getId(),
                r.getEtat().name(),
                r.getAcceptedAt()
        );
        return ResponseEntity.ok(resp);
    }

    @PostMapping("/reclamations/{id}/response/prepare")
    public ResponseEntity<ReponsePreparedResponse> prepareResponse(
            @PathVariable Long id,
            @RequestHeader(name = "X-Agent-Id") String agentIdHeader,
            @RequestBody PrepareReponseRequest body) {

        // 1) parser agentId
        Long agentId;
        try { agentId = Long.valueOf(agentIdHeader); } catch (Exception ex) {
            return ResponseEntity.badRequest().build();
        }

        // 2) appeler service
        Reponse rep = reclamationService.prepareResponse(
                id, agentId, body.getSubject(), body.getDescription(),
                body.getAttachmentUrl(), body.getAttachmentFileName(),
                body.getIsFinal()
        );

        // 3) mapper réponse
        ReponsePreparedResponse resp = new ReponsePreparedResponse();
        resp.setId(rep.getId());
        resp.setIdreclamation(rep.getReclamation().getId());
        resp.setSubject(rep.getSubject());
        resp.setUpdatedAt(rep.getUpdatedAt());

        return ResponseEntity.ok(resp);
    }



}
