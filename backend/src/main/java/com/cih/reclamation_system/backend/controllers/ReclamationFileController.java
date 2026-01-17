package com.cih.reclamation_system.backend.controllers;

import com.cih.reclamation_system.backend.service.MinioService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;

/**
 * Contrôleur pour gérer les fichiers des réclamations stockés dans MinIO
 */
@RestController
@RequestMapping("/api/reclamations/files")
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:5173"})
public class ReclamationFileController {

    private final MinioService minioService;

    @Autowired
    public ReclamationFileController(MinioService minioService) {
        this.minioService = minioService;
    }

    /**
     * Génère une URL sécurisée pour télécharger une pièce jointe de réclamation
     * @param fileKey Clé du fichier dans MinIO (ex: "reclamations/2025/08/09/uuid_filename.pdf")
     * @return URL sécurisée valable 10 minutes
     */
    @GetMapping("/download")
    public ResponseEntity<String> getDownloadUrl(@RequestParam String fileKey) {
        try {
            String presignedUrl = minioService.getPresignedUrl(fileKey);
            return ResponseEntity.ok(presignedUrl);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Erreur lors de la génération de l'URL: " + e.getMessage());
        }
    }

    /**
     * Supprime une pièce jointe de réclamation depuis MinIO
     * @param fileKey Clé du fichier dans MinIO
     * @return Message de confirmation
     */
    @DeleteMapping("/delete")
    public ResponseEntity<String> deleteFile(@RequestParam String fileKey) {
        try {
            minioService.deleteFile(fileKey);
            return ResponseEntity.ok("Fichier supprimé avec succès");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Erreur lors de la suppression: " + e.getMessage());
        }
    }
}
