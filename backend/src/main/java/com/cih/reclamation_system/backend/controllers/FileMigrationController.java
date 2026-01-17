package com.cih.reclamation_system.backend.controllers;

import com.cih.reclamation_system.backend.service.FileMigrationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

/**
 * Contrôleur pour gérer la migration des fichiers vers MinIO
 * ATTENTION: Ce contrôleur ne doit être accessible qu'aux administrateurs en production
 */
@RestController
@RequestMapping("/api/admin/migration")
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:5173"})
public class FileMigrationController {

    private final FileMigrationService fileMigrationService;

    @Autowired
    public FileMigrationController(FileMigrationService fileMigrationService) {
        this.fileMigrationService = fileMigrationService;
    }

    /**
     * Déclenche la migration de tous les fichiers des réclamations vers MinIO
     * @return Résultat de la migration
     */
    @PostMapping("/files-to-minio")
    public ResponseEntity<Map<String, Object>> migrateFilesToMinio() {
        try {
            int migratedCount = fileMigrationService.migrateAllReclamationFiles();
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Migration terminée avec succès");
            response.put("migratedCount", migratedCount);
            
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", "Erreur lors de la migration: " + e.getMessage());
            response.put("error", e.getClass().getSimpleName());
            
            return ResponseEntity.internalServerError().body(response);
        }
    }

    /**
     * Vérifie le statut de la migration
     * @return Statut actuel
     */
    @GetMapping("/status")
    public ResponseEntity<Map<String, Object>> getMigrationStatus() {
        Map<String, Object> status = new HashMap<>();
        status.put("service", "File Migration Service");
        status.put("status", "active");
        status.put("description", "Service de migration des fichiers du stockage local vers MinIO");
        status.put("endpoints", new String[]{
            "POST /api/admin/migration/files-to-minio - Déclenche la migration",
            "GET /api/admin/migration/status - Statut du service"
        });
        
        return ResponseEntity.ok(status);
    }
}
