package com.cih.reclamation_system.backend.controllers;

import com.cih.reclamation_system.backend.service.MinioService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import jakarta.servlet.http.HttpServletRequest;
import java.io.IOException;
import java.util.Map;

/**
 * Contrôleur dédié à la gestion des fichiers (pièces jointes).
 * 
 * Normes respectées :
 * - Séparation claire : ce contrôleur ne gère que les fichiers, pas les réclamations.
 * - Sécurité : aucun credential exposé, tout passe par MinioService.
 * - DRY : réutilisation des méthodes centralisées de MinioService.
 * - Lisibilité / Maintenabilité : endpoints simples et clairs.
 */
@RestController
@RequestMapping("/api/files")
@CrossOrigin(origins = "*")
public class FileController {

    private final MinioService minioService;

    public FileController(MinioService minioService) {
        this.minioService = minioService;
    }

    /**
     * Upload d'un fichier vers MinIO.
     * Utilisé par le client lorsqu’il soumet une réclamation avec pièce jointe.
     */
    @PostMapping("/upload")
    public ResponseEntity<Map<String, String>> uploadFile(@RequestParam("file") MultipartFile file) throws IOException {
        String fileName = minioService.uploadFile(file);
        return ResponseEntity.ok(Map.of(
                "message", "Fichier uploadé avec succès",
                "fileName", fileName
        ));
    }

    /**
     * Génère une URL sécurisée pour télécharger un fichier depuis MinIO.
     * Utilisé par l’agent lorsqu’il consulte une réclamation.
     */
    @GetMapping("/download/**")
    public ResponseEntity<Map<String, String>> getDownloadUrl(HttpServletRequest request) {
        try {
            // Extract the full path after /download/
            String fullPath = request.getRequestURI();
            String downloadPath = fullPath.substring(fullPath.indexOf("/download/") + "/download/".length());
            // Heuristic: if the key looks like a date path (YYYY/MM/DD/..) without a logical root,
            // assume it's under the 'reclamations/' namespace used during upload.
            if (!downloadPath.startsWith("reclamations/") && !downloadPath.startsWith("profiles/") &&
                downloadPath.matches("\\d{4}/\\d{2}/\\d{2}/.+")) {
                downloadPath = "reclamations/" + downloadPath;
            }
            
            System.out.println("FileController: Requesting download URL for fileName: " + downloadPath);
            String url = minioService.getPresignedUrl(downloadPath);
            System.out.println("FileController: Successfully generated URL for fileName: " + downloadPath);
            return ResponseEntity.ok(Map.of(
                    "downloadUrl", url
            ));
        } catch (Exception e) {
            System.err.println("FileController: Error generating download URL");
            System.err.println("Error details: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(500).body(Map.of(
                    "error", "Failed to generate download URL: " + e.getMessage()
            ));
        }
    }

    /**
     * Variante sûre via query param pour les clés qui contiennent des slashs/caractères spéciaux.
     * Exemple: /api/files/download?fileKey=profiles/admin-1/uuid_name.png
     */
    @GetMapping("/download")
    public ResponseEntity<Map<String, String>> getDownloadUrlByQuery(@RequestParam("fileKey") String fileKey) {
        try {
            String url = minioService.getPresignedUrl(fileKey);
            return ResponseEntity.ok(Map.of("downloadUrl", url));
        } catch (Exception e) {
            return ResponseEntity.status(500).body(Map.of(
                    "error", "Failed to generate download URL: " + e.getMessage()
            ));
        }
    }
}
