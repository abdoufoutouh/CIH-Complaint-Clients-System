package com.cih.reclamation_system.backend.controller;

import com.cih.reclamation_system.backend.service.MinioService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.HashMap;
import java.util.Map;

/**
 * Contrôleur de test pour vérifier la configuration MinIO
 * ATTENTION: À supprimer en production
 */
@RestController
@RequestMapping("/api/test/minio")
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:5173"})
public class MinioTestController {

    private final MinioService minioService;

    @Autowired
    public MinioTestController(MinioService minioService) {
        this.minioService = minioService;
    }

    /**
     * Test d'upload d'un fichier vers MinIO
     * @param file Fichier à uploader
     * @return Résultat du test
     */
    @PostMapping("/upload-test")
    public ResponseEntity<Map<String, Object>> testUpload(@RequestParam("file") MultipartFile file) {
        Map<String, Object> response = new HashMap<>();
        
        try {
            if (file.isEmpty()) {
                response.put("success", false);
                response.put("message", "Aucun fichier fourni");
                return ResponseEntity.badRequest().body(response);
            }

            // Test d'upload avec préfixe de test
            String uploadedKey = minioService.uploadFile(file, "test");
            
            // Générer une URL de téléchargement
            String downloadUrl = minioService.getPresignedUrl(uploadedKey);
            
            response.put("success", true);
            response.put("message", "Test d'upload réussi");
            response.put("uploadedKey", uploadedKey);
            response.put("downloadUrl", downloadUrl);
            response.put("fileName", file.getOriginalFilename());
            response.put("fileSize", file.getSize());
            
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Erreur lors du test: " + e.getMessage());
            response.put("error", e.getClass().getSimpleName());
            
            return ResponseEntity.internalServerError().body(response);
        }
    }

    /**
     * Test de génération d'URL de téléchargement
     * @param fileKey Clé du fichier à tester
     * @return URL générée
     */
    @GetMapping("/download-test")
    public ResponseEntity<Map<String, Object>> testDownload(@RequestParam String fileKey) {
        Map<String, Object> response = new HashMap<>();
        
        try {
            String downloadUrl = minioService.getPresignedUrl(fileKey);
            
            response.put("success", true);
            response.put("message", "URL de téléchargement générée avec succès");
            response.put("fileKey", fileKey);
            response.put("downloadUrl", downloadUrl);
            
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Erreur lors de la génération de l'URL: " + e.getMessage());
            response.put("error", e.getClass().getSimpleName());
            
            return ResponseEntity.internalServerError().body(response);
        }
    }

    /**
     * Test de suppression d'un fichier
     * @param fileKey Clé du fichier à supprimer
     * @return Résultat de la suppression
     */
    @DeleteMapping("/delete-test")
    public ResponseEntity<Map<String, Object>> testDelete(@RequestParam String fileKey) {
        Map<String, Object> response = new HashMap<>();
        
        try {
            minioService.deleteFile(fileKey);
            
            response.put("success", true);
            response.put("message", "Fichier supprimé avec succès");
            response.put("fileKey", fileKey);
            
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Erreur lors de la suppression: " + e.getMessage());
            response.put("error", e.getClass().getSimpleName());
            
            return ResponseEntity.internalServerError().body(response);
        }
    }

    /**
     * Test de connexion à MinIO
     * @return Statut de la connexion
     */
    @GetMapping("/connection-test")
    public ResponseEntity<Map<String, Object>> testConnection() {
        Map<String, Object> response = new HashMap<>();
        
        try {
            // Test simple avec un fichier de test
            String testKey = "test/connection-test.txt";
            String testContent = "Test de connexion MinIO - " + System.currentTimeMillis();
            
            // Créer un fichier de test temporaire
            MultipartFileWrapper testFile = new MultipartFileWrapper("connection-test.txt", testContent.getBytes());
            
            // Upload
            String uploadedKey = minioService.uploadFile(testFile, "test");
            
            // Générer URL
            String downloadUrl = minioService.getPresignedUrl(uploadedKey);
            
            // Supprimer le fichier de test
            minioService.deleteFile(uploadedKey);
            
            response.put("success", true);
            response.put("message", "Connexion à MinIO réussie");
            response.put("testKey", testKey);
            response.put("downloadUrl", downloadUrl);
            
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Erreur de connexion à MinIO: " + e.getMessage());
            response.put("error", e.getClass().getSimpleName());
            
            return ResponseEntity.internalServerError().body(response);
        }
    }

    /**
     * Wrapper simple pour MultipartFile pour les tests
     */
    private static class MultipartFileWrapper implements MultipartFile {
        private final String fileName;
        private final byte[] content;

        public MultipartFileWrapper(String fileName, byte[] content) {
            this.fileName = fileName;
            this.content = content;
        }

        @Override
        public String getName() {
            return "file";
        }

        @Override
        public String getOriginalFilename() {
            return fileName;
        }

        @Override
        public String getContentType() {
            return "text/plain";
        }

        @Override
        public boolean isEmpty() {
            return content == null || content.length == 0;
        }

        @Override
        public long getSize() {
            return content != null ? content.length : 0;
        }

        @Override
        public byte[] getBytes() {
            return content;
        }

        @Override
        public java.io.InputStream getInputStream() {
            return new java.io.ByteArrayInputStream(content);
        }

        @Override
        public void transferTo(java.io.File dest) throws java.io.IOException, IllegalStateException {
            java.nio.file.Files.write(dest.toPath(), content);
        }
    }
}
