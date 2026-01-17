package com.cih.reclamation_system.backend.controllers;

import com.cih.reclamation_system.backend.models.Agent;
import com.cih.reclamation_system.backend.models.Admin;
import com.cih.reclamation_system.backend.models.Groupe;
import com.cih.reclamation_system.backend.models.Category;
import com.cih.reclamation_system.backend.repository.AgentRepo;
import com.cih.reclamation_system.backend.repository.adminrepo;
import com.cih.reclamation_system.backend.repository.CategoryRepository;
import com.cih.reclamation_system.backend.repository.GroupeRepo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/groupes")
@CrossOrigin(origins = "*")
public class GroupeController {

    @Autowired
    private GroupeRepo groupeRepo;

    @Autowired
    private AgentRepo agentRepo;

    @Autowired
    private adminrepo adminRepo;

    @Autowired
    private CategoryRepository categoryRepository;

    @GetMapping
    public ResponseEntity<List<com.cih.reclamation_system.backend.dto.response.GroupeDTO>> getAll() {
        List<Groupe> groupes = groupeRepo.findAllFetchCategories();
        List<com.cih.reclamation_system.backend.dto.response.GroupeDTO> dtos = new ArrayList<>();
        for (Groupe g : groupes) {
            var dto = new com.cih.reclamation_system.backend.dto.response.GroupeDTO();
            dto.setId(g.getId());
            dto.setNom(g.getNom());
            // categories as codes
            var codes = new ArrayList<String>();
            for (Category c : g.getCategories()) {
                codes.add(c.getCode());
            }
            dto.setCategories(codes);

            // agents as lite DTOs (querying by groupe id to avoid touching lazy collection)
            var agentDtos = new ArrayList<com.cih.reclamation_system.backend.dto.response.AgentLiteDTO>();
            for (Agent a : agentRepo.findByGroupeId(g.getId())) {
                agentDtos.add(new com.cih.reclamation_system.backend.dto.response.AgentLiteDTO(a.getId(), a.getNom(), a.getPrenom()));
            }
            dto.setAgents(agentDtos);

            dtos.add(dto);
        }
        return ResponseEntity.ok(dtos);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id) {
        Optional<Groupe> existing = groupeRepo.findById(id);
        if (existing.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        // Detach agents
        List<Agent> agents = agentRepo.findAll();
        for (Agent a : agents) {
            if (a.getGroupe() != null && Objects.equals(a.getGroupe().getId(), id)) {
                a.setGroupe(null);
                agentRepo.save(a);
            }
        }
        // Detach categories
        categoryRepository.findAll().forEach(cat -> {
            if (cat.getGroupe() != null && Objects.equals(cat.getGroupe().getId(), id)) {
                cat.setGroupe(null);
                categoryRepository.save(cat);
            }
        });
        groupeRepo.deleteById(id);
        return ResponseEntity.ok(Map.of("success", true));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Groupe> getById(@PathVariable Long id) {
        return groupeRepo.findByIdFetchCategories(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<?> create(@RequestBody Map<String, Object> payload) {
        try {
            String nom = Objects.toString(payload.get("nom"), null);
            Number adminIdNum = (Number) payload.get("adminId");
            if (nom == null || nom.trim().isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of("success", false, "message", "Le nom du groupe est requis"));
            }

            Groupe g = new Groupe();
            g.setNom(nom.trim());
            g.setDate_creation(new Date());

            // if (adminIdNum != null) {
            //     Long adminId = adminIdNum.longValue();
            //     Optional<Admin> admin = adminRepo.findById(adminId);
            //     admin.ifPresent(g::setAdmin);
            // }

            Groupe saved = groupeRepo.save(g);
            return ResponseEntity.status(HttpStatus.CREATED).body(saved);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of("success", false, "message", e.getMessage()));
        }
    }

    @PostMapping("/{groupeId}/agents/{agentId}")
    public ResponseEntity<?> addAgentToGroup(@PathVariable Long groupeId, @PathVariable Long agentId) {
        Optional<Groupe> gOpt = groupeRepo.findById(groupeId);
        Optional<Agent> aOpt = agentRepo.findById(agentId);
        if (gOpt.isEmpty() || aOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        Agent agent = aOpt.get();
        agent.setGroupe(gOpt.get());
        agentRepo.save(agent);
        return ResponseEntity.ok(Map.of("success", true));
    }

    @DeleteMapping("/{groupeId}/agents/{agentId}")
    public ResponseEntity<?> removeAgentFromGroup(@PathVariable Long groupeId, @PathVariable Long agentId) {
        Optional<Agent> aOpt = agentRepo.findById(agentId);
        if (aOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        Agent agent = aOpt.get();
        if (agent.getGroupe() != null && Objects.equals(agent.getGroupe().getId(), groupeId)) {
            agent.setGroupe(null);
            agentRepo.save(agent);
        }
        return ResponseEntity.ok(Map.of("success", true));
    }

    // Batch set agents for a group (assign exactly the provided ids, detach others)
    @PutMapping("/{groupeId}/agents")
    public ResponseEntity<?> setGroupAgents(@PathVariable Long groupeId, @RequestBody Map<String, Object> payload) {
        Optional<Groupe> gOpt = groupeRepo.findById(groupeId);
        if (gOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        Object idsObj = payload.get("ids");
        if (!(idsObj instanceof List<?> rawIds)) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", "'ids' must be an array"));
        }

        // Normalize to set of Longs
        Set<Long> targetIds = new HashSet<>();
        for (Object o : rawIds) {
            if (o instanceof Number n) targetIds.add(n.longValue());
            else if (o != null) {
                try { targetIds.add(Long.parseLong(o.toString())); } catch (NumberFormatException ignored) {}
            }
        }

        // Detach agents currently in this group but not in target
        for (Agent a : agentRepo.findAll()) {
            if (a.getGroupe() != null && Objects.equals(a.getGroupe().getId(), groupeId) && !targetIds.contains(a.getId())) {
                a.setGroupe(null);
                agentRepo.save(a);
            }
        }

        // Attach all target agents to this group
        for (Long id : targetIds) {
            agentRepo.findById(id).ifPresent(a -> {
                a.setGroupe(gOpt.get());
                agentRepo.save(a);
            });
        }

        // Return updated group (lightweight)
        return ResponseEntity.ok(Map.of("success", true));
    }

    @PutMapping("/{groupeId}/categories")
    public ResponseEntity<?> setGroupCategories(@PathVariable Long groupeId, @RequestBody Map<String, Object> payload) {
        Optional<Groupe> gOpt = groupeRepo.findByIdFetchCategories(groupeId);
        if (gOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        Object codesObj = payload.get("codes");
        if (!(codesObj instanceof List<?> codesList)) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", "'codes' must be an array"));
        }

        Groupe group = gOpt.get();

        // Build target set of codes (upper-case, trimmed)
        Set<String> targetCodes = new HashSet<>();
        for (Object c : codesList) {
            if (c != null) {
                targetCodes.add(c.toString().trim());
            }
        }

        // Detach categories currently linked to this group but not in target
        List<Category> current = new ArrayList<>(group.getCategories());
        for (Category cat : current) {
            if (!targetCodes.contains(cat.getCode())) {
                cat.setGroupe(null);
                categoryRepository.save(cat);
            }
        }

        // Attach all target codes to this group
        for (String code : targetCodes) {
            categoryRepository.findByCodeIgnoreCase(code).ifPresent(cat -> {
                cat.setGroupe(group);
                categoryRepository.save(cat);
            });
        }

        // Reload and return
        Groupe updated = groupeRepo.findByIdFetchCategories(groupeId).orElse(group);
        return ResponseEntity.ok(updated);
    }

    @GetMapping("/agents")
    public ResponseEntity<List<com.cih.reclamation_system.backend.dto.AgentDTO>> listAgents() {
        List<Agent> all = agentRepo.findAll();
        List<com.cih.reclamation_system.backend.dto.AgentDTO> dtos = new ArrayList<>();
        for (Agent a : all) {
            var dto = new com.cih.reclamation_system.backend.dto.AgentDTO();
            dto.setId(a.getId());
            dto.setNom(a.getNom());
            dto.setPrenom(a.getPrenom());
            dto.setEmail(a.getEmail());
            dto.setTelephone(a.getTelephone());
            dto.setAdresse(a.getAdresse());
            dto.setProfile_image_url(a.getProfile_image_url());
            dto.setRole(a.getRole());
            dto.setDisponibilite(a.getDisponibilite());
            if (a.getGroupe() != null) {
                dto.setGroupeId(a.getGroupe().getId());
                dto.setGroupeNom(a.getGroupe().getNom());
            }
            dtos.add(dto);
        }
        return ResponseEntity.ok(dtos);
    }
}
