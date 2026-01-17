package com.cih.reclamation_system.backend.controllers;

import com.cih.reclamation_system.backend.dto.AdminDashboardStatsDTO;
import com.cih.reclamation_system.backend.dto.AgentPerformanceDTO;
import com.cih.reclamation_system.backend.dto.AgentDTO;
import com.cih.reclamation_system.backend.dto.AgentStatsDTO;
import com.cih.reclamation_system.backend.dto.MonthlyStatDTO;
import com.cih.reclamation_system.backend.models.*;
import com.cih.reclamation_system.backend.repository.*;
import com.cih.reclamation_system.backend.service.ReclamationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.MediaType;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import com.cih.reclamation_system.backend.service.AgentService;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = "*")
public class AdminController {

    @Autowired
    private adminrepo adminRepository;
    
    @Autowired
    private AgentRepo agentRepository;
    
    @Autowired
    private ClientRepo clientRepository;
    
    @Autowired
    private ReclamationRepo reclamationRepository;
    
    @Autowired
    private ReclamationService reclamationService;
    
    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private AgentService agentService;

    // Dashboard Statistics
    @GetMapping("/dashboard/stats")
    public ResponseEntity<AdminDashboardStatsDTO> getDashboardStats() {
        try {
            AdminDashboardStatsDTO stats = new AdminDashboardStatsDTO();
            
            // Total counts
            stats.setTotalAgents(agentRepository.count());
            stats.setTotalClients(clientRepository.count());
            stats.setTotalReclamations(reclamationRepository.count());
            
            // Active agents (available)
            long activeAgents = agentRepository.findAll().stream()
                .filter(agent -> agent.getDisponibilite() == Disponibilite.DISPONIBLE)
                .count();
            stats.setActiveAgents(activeAgents);
            
            // Reclamations by status
            Map<String, Long> reclamationsByStatus = reclamationRepository.findAll().stream()
                .collect(Collectors.groupingBy(
                    reclamation -> reclamation.getEtat() != null ? reclamation.getEtat().toString() : "UNKNOWN",
                    Collectors.counting()
                ));
            stats.setReclamationsByStatus(reclamationsByStatus);
            
            // Reclamations by category
            Map<String, Long> reclamationsByCategory = reclamationRepository.findAll().stream()
                .collect(Collectors.groupingBy(
                    reclamation -> reclamation.getCategorie() != null ? reclamation.getCategorie().toString() : "UNKNOWN",
                    Collectors.counting()
                ));
            stats.setReclamationsByCategory(reclamationsByCategory);
            
            // Reclamations by priority
            Map<String, Long> reclamationsByPriority = reclamationRepository.findAll().stream()
                .collect(Collectors.groupingBy(
                    reclamation -> reclamation.getPriorite() != null ? reclamation.getPriorite().toString() : "UNKNOWN",
                    Collectors.counting()
                ));
            stats.setReclamationsByPriority(reclamationsByPriority);
            
            return ResponseEntity.ok(stats);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    // Get all agents with their statistics
    @GetMapping("/agents")
    @Transactional
    public ResponseEntity<List<AgentStatsDTO>> getAllAgents() {
        try {
            List<Agent> agents = agentRepository.findAll();
            List<AgentStatsDTO> agentStats = new ArrayList<>();
            
            for (Agent agent : agents) {
                AgentStatsDTO agentStat = new AgentStatsDTO();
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
                    dto.setGroupe(new com.cih.reclamation_system.backend.dto.response.GroupeLiteDTO(
                        agent.getGroupe().getId(), agent.getGroupe().getNom()
                    ));
                }
                agentStat.setAgent(dto);
                
                // Get reclamations count for this agent
                long totalReclamations = reclamationRepository.findAll().stream()
                    .filter(reclamation -> reclamation.getAgent() != null && 
                            reclamation.getAgent().getId() == agent.getId())
                    .count();
                agentStat.setTotalReclamations(totalReclamations);
                
                // Get resolved reclamations count
                long resolvedReclamations = reclamationRepository.findAll().stream()
                    .filter(reclamation -> reclamation.getAgent() != null && 
                            reclamation.getAgent().getId() == agent.getId() &&
                            reclamation.getEtat() == Etat.RESOLUE)
                    .count();
                agentStat.setResolvedReclamations(resolvedReclamations);
                
                // Calculate resolution rate
                double resolutionRate = totalReclamations > 0 ? 
                    (double) resolvedReclamations / totalReclamations * 100 : 0;
                agentStat.setResolutionRate(Math.round(resolutionRate * 100.0) / 100.0);
                
                agentStats.add(agentStat);
            }
            
            return ResponseEntity.ok(agentStats);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    // Get agent performance details
    @GetMapping("/agents/{agentId}/performance")
    public ResponseEntity<AgentPerformanceDTO> getAgentPerformance(@PathVariable Long agentId) {
        try {
            Agent agent = agentRepository.findById(agentId).orElse(null);
            if (agent == null) {
                return ResponseEntity.notFound().build();
            }
            
            AgentPerformanceDTO performance = new AgentPerformanceDTO();
            performance.setAgent(agent);
            
            // Get all reclamations for this agent
            List<Reclamation> agentReclamations = reclamationRepository.findAll().stream()
                .filter(reclamation -> reclamation.getAgent() != null && 
                        reclamation.getAgent().getId() == agentId)
                .collect(Collectors.toList());
            
            performance.setTotalReclamations(agentReclamations.size());
            
            // Group by status
            Map<String, Long> reclamationsByStatus = agentReclamations.stream()
                .collect(Collectors.groupingBy(
                    reclamation -> reclamation.getEtat() != null ? reclamation.getEtat().toString() : "UNKNOWN",
                    Collectors.counting()
                ));
            performance.setReclamationsByStatus(reclamationsByStatus);
            
            // Group by category
            Map<String, Long> reclamationsByCategory = agentReclamations.stream()
                .collect(Collectors.groupingBy(
                    reclamation -> reclamation.getCategorie() != null ? reclamation.getCategorie().toString() : "UNKNOWN",
                    Collectors.counting()
                ));
            performance.setReclamationsByCategory(reclamationsByCategory);
            
            // Monthly resolved stats
            List<MonthlyStatDTO> monthlyStats = reclamationService.getMonthlyResolvedStatsByAgent(agentId);
            performance.setMonthlyStats(monthlyStats);
            
            return ResponseEntity.ok(performance);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    // Create new agent
    @PostMapping("/agents")
    public ResponseEntity<Map<String, Object>> createAgent(@RequestBody Agent agent) {
        try {
            // Check if email already exists
            if (agentRepository.findByEmail(agent.getEmail()).isPresent()) {
                Map<String, Object> response = new HashMap<>();
                response.put("success", false);
                response.put("message", "Un agent avec cet email existe déjà");
                return ResponseEntity.badRequest().body(response);
            }
            
            Agent savedAgent = agentService.createAgentAndEmailPassword(agent);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Agent créé avec succès");
            response.put("agent", savedAgent);
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", "Erreur lors de la création de l'agent: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    // Fallback for cases where frontend sends text/plain JSON (e.g., mis-set headers)
    @PostMapping(value = "/agents", consumes = MediaType.TEXT_PLAIN_VALUE)
    public ResponseEntity<Map<String, Object>> createAgentFromText(@RequestBody String rawBody) {
        try {
            ObjectMapper mapper = new ObjectMapper();
            Agent agent = mapper.readValue(rawBody, Agent.class);

            if (agentRepository.findByEmail(agent.getEmail()).isPresent()) {
                Map<String, Object> response = new HashMap<>();
                response.put("success", false);
                response.put("message", "Un agent avec cet email existe déjà");
                return ResponseEntity.badRequest().body(response);
            }

            Agent savedAgent = agentService.createAgentAndEmailPassword(agent);

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Agent créé avec succès");
            response.put("agent", savedAgent);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", "Erreur lors de la création de l'agent: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    // Update agent
    @PutMapping("/agents/{agentId}")
    public ResponseEntity<Map<String, Object>> updateAgent(@PathVariable Long agentId, @RequestBody Agent updatedAgent) {
        try {
            Agent agent = agentRepository.findById(agentId).orElse(null);
            if (agent == null) {
                Map<String, Object> response = new HashMap<>();
                response.put("success", false);
                response.put("message", "Agent non trouvé");
                return ResponseEntity.notFound().build();
            }
            
            // Update fields
            if (updatedAgent.getNom() != null) agent.setNom(updatedAgent.getNom());
            if (updatedAgent.getPrenom() != null) agent.setPrenom(updatedAgent.getPrenom());
            if (updatedAgent.getEmail() != null) agent.setEmail(updatedAgent.getEmail());
            if (updatedAgent.getTelephone() != null) agent.setTelephone(updatedAgent.getTelephone());
            if (updatedAgent.getAdresse() != null) agent.setAdresse(updatedAgent.getAdresse());
            if (updatedAgent.getProfile_image_url() != null) agent.setProfile_image_url(updatedAgent.getProfile_image_url());
            if (updatedAgent.getDisponibilite() != null) agent.setDisponibilite(updatedAgent.getDisponibilite());
            
            Agent savedAgent = agentRepository.save(agent);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Agent mis à jour avec succès");
            response.put("agent", savedAgent);
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", "Erreur lors de la mise à jour: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    // Delete agent
    @DeleteMapping("/agents/{agentId}")
    public ResponseEntity<Map<String, Object>> deleteAgent(@PathVariable Long agentId) {
        try {
            Agent agent = agentRepository.findById(agentId).orElse(null);
            if (agent == null) {
                Map<String, Object> response = new HashMap<>();
                response.put("success", false);
                response.put("message", "Agent non trouvé");
                return ResponseEntity.notFound().build();
            }
            
            // Check if agent has active reclamations
            long activeReclamations = reclamationRepository.findAll().stream()
                .filter(reclamation -> reclamation.getAgent() != null && 
                        reclamation.getAgent().getId() == agentId &&
                        reclamation.getEtat() != Etat.RESOLUE)
                .count();
            
            if (activeReclamations > 0) {
                Map<String, Object> response = new HashMap<>();
                response.put("success", false);
                response.put("message", "Impossible de supprimer l'agent car il a des réclamations actives");
                return ResponseEntity.badRequest().body(response);
            }
            
            agentRepository.delete(agent);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Agent supprimé avec succès");
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", "Erreur lors de la suppression: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    // Get all reclamations for admin overview
    @GetMapping("/reclamations")
    @Transactional(readOnly = true)
    public ResponseEntity<List<com.cih.reclamation_system.backend.dto.response.AdminReclamationDTO>> getAllReclamations() {
        try {
            List<Reclamation> reclamations = reclamationRepository.findAll();
            List<com.cih.reclamation_system.backend.dto.response.AdminReclamationDTO> dtos = new ArrayList<>();
            for (Reclamation r : reclamations) {
                com.cih.reclamation_system.backend.dto.response.AdminReclamationDTO dto = new com.cih.reclamation_system.backend.dto.response.AdminReclamationDTO();
                dto.setId(r.getId());
                dto.setTitre(r.getTire());
                dto.setDescription(r.getDescription());
                dto.setCategorie(r.getCategorie());
                dto.setPriorite(r.getPriorite());
                dto.setEtat(r.getEtat());
                dto.setDate(r.getDate());
                dto.setDateResolution(r.getDateResolution());
                if (r.getClient() != null) {
                    var c = new com.cih.reclamation_system.backend.dto.response.ClientSummaryDTO();
                    c.setId(r.getClient().getId());
                    c.setNom(r.getClient().getNom());
                    c.setPrenom(r.getClient().getPrenom());
                    c.setEmail(r.getClient().getEmail());
                    c.setProfile_image_url(r.getClient().getProfile_image_url());
                    c.setTelephone(r.getClient().getTelephone());
                    c.setAdresse(r.getClient().getAdresse());
                    dto.setClient(c);
                }
                if (r.getAgent() != null) {
                    var a = new com.cih.reclamation_system.backend.dto.response.AgentSummaryDTO();
                    a.setId(r.getAgent().getId());
                    a.setNom(r.getAgent().getNom());
                    a.setPrenom(r.getAgent().getPrenom());
                    a.setProfile_image_url(r.getAgent().getProfile_image_url());
                    a.setEmail(r.getAgent().getEmail());
                    a.setTelephone(r.getAgent().getTelephone());
                    a.setDisponibilite(r.getAgent().getDisponibilite() != null ? r.getAgent().getDisponibilite().name() : null);
                    if (r.getAgent().getGroupe() != null) {
                        a.setGroupe(new com.cih.reclamation_system.backend.dto.response.GroupeLiteDTO(
                            r.getAgent().getGroupe().getId(), r.getAgent().getGroupe().getNom()
                        ));
                    }
                    dto.setAgent(a);
                }
                dtos.add(dto);
            }
            return ResponseEntity.ok(dtos);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    // Update a reclamation (admin)
    @PutMapping("/reclamations/{id}")
    public ResponseEntity<Reclamation> updateReclamation(
            @PathVariable Long id,
            @RequestBody Reclamation updatedReclamation) {
        try {
            Optional<Reclamation> optionalReclamation = reclamationRepository.findById(id);
            if (optionalReclamation.isEmpty()) {
                return ResponseEntity.notFound().build();
            }

            Reclamation reclamation = optionalReclamation.get();

            // Update primitive fields if provided
            if (updatedReclamation.getTire() != null) reclamation.setTire(updatedReclamation.getTire());
            if (updatedReclamation.getDescription() != null) reclamation.setDescription(updatedReclamation.getDescription());
            if (updatedReclamation.getLien() != null) reclamation.setLien(updatedReclamation.getLien());
            if (updatedReclamation.getPieceJointe() != null) reclamation.setPieceJointe(updatedReclamation.getPieceJointe());
            if (updatedReclamation.getPriorite() != null) reclamation.setPriorite(updatedReclamation.getPriorite());
            if (updatedReclamation.getCategorie() != null) reclamation.setCategorie(updatedReclamation.getCategorie());
            if (updatedReclamation.getEtat() != null) reclamation.setEtat(updatedReclamation.getEtat());
            if (updatedReclamation.getDate() != null) reclamation.setDate(updatedReclamation.getDate());
            if (updatedReclamation.getDateResolution() != null) reclamation.setDateResolution(updatedReclamation.getDateResolution());

            // Update agent assignment if provided (by id)
            if (updatedReclamation.getAgent() != null) {
                Long agentId = updatedReclamation.getAgent().getId();
                if (agentId != null) {
                    Agent agent = agentRepository.findById(agentId).orElse(null);
                    reclamation.setAgent(agent);
                } else {
                    reclamation.setAgent(null);
                }
            }

            Reclamation saved = reclamationRepository.save(reclamation);
            return ResponseEntity.ok(saved);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    // Get reclamations by filters
    @GetMapping("/reclamations/filter")
    public ResponseEntity<List<Reclamation>> getFilteredReclamations(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String etat,
            @RequestParam(required = false) String priorite,
            @RequestParam(required = false) String categorie,
            @RequestParam(required = false) Long agentId) {
        
        try {
            List<Reclamation> allReclamations = reclamationRepository.findAll();
            
            List<Reclamation> filtered = allReclamations.stream()
                .filter(reclamation -> {
                    // Search filter
                    if (search != null && !search.trim().isEmpty()) {
                        String searchLower = search.toLowerCase();
                        boolean matchesSearch = (reclamation.getTire() != null && 
                                               reclamation.getTire().toLowerCase().contains(searchLower)) ||
                                              (reclamation.getDescription() != null && 
                                               reclamation.getDescription().toLowerCase().contains(searchLower));
                        if (!matchesSearch) return false;
                    }
                    
                    // Status filter
                    if (etat != null && !etat.trim().isEmpty()) {
                        try {
                            Etat status = Etat.valueOf(etat.toUpperCase());
                            if (reclamation.getEtat() != status) return false;
                        } catch (IllegalArgumentException e) {
                            // Invalid status, skip filter
                        }
                    }
                    
                    // Priority filter
                    if (priorite != null && !priorite.trim().isEmpty()) {
                        try {
                            Priorite priority = Priorite.valueOf(priorite.toUpperCase());
                            if (reclamation.getPriorite() != priority) return false;
                        } catch (IllegalArgumentException e) {
                            // Invalid priority, skip filter
                        }
                    }
                    
                    // Category filter
                    if (categorie != null && !categorie.trim().isEmpty()) {
                        try {
                            Categorie category = Categorie.valueOf(categorie.toUpperCase());
                            if (reclamation.getCategorie() != category) return false;
                        } catch (IllegalArgumentException e) {
                            // Invalid category, skip filter
                        }
                    }
                    
                    // Agent filter
                    if (agentId != null && reclamation.getAgent() != null) {
                        if (reclamation.getAgent().getId() != agentId) return false;
                    }
                    
                    return true;
                })
                .collect(Collectors.toList());
            
            return ResponseEntity.ok(filtered);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    // Legacy methods for backward compatibility
    @GetMapping("/dashboard/Admin")
    public String dashboard() {
        return "Bienvenue Admin !";
    }

    @PostMapping("/create")
    public String createAdmin(@RequestBody Admin admin) {
        String password = admin.getPassword();
        if (!isBCryptHash(password)) {
            admin.setPassword(passwordEncoder.encode(password));
        } else {
            admin.setPassword(password);
        }
        adminRepository.save(admin);
        return "Admin créé avec succès !";
    }

    private boolean isBCryptHash(String password) {
        return password != null &&
               password.length() == 60 &&
               (password.startsWith("$2a$") ||
                password.startsWith("$2b$") ||
                password.startsWith("$2y$"));
    }
}
