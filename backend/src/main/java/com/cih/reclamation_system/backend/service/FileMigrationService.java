package com.cih.reclamation_system.backend.service;

import com.cih.reclamation_system.backend.models.Reclamation;
import com.cih.reclamation_system.backend.repository.ReclamationRepo;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.Optional;

/**
 * Service pour migrer les fichiers existants du stockage local vers MinIO
 */
@Service
public class FileMigrationService {

    private static final Logger log = LoggerFactory.getLogger(FileMigrationService.class);

    private final ReclamationRepo reclamationRepo;
    private final MinioService minioService;

    @Value("${uploads.base-dir:uploads}")
    private String uploadsBaseDir;

    @Autowired
    public FileMigrationService(ReclamationRepo reclamationRepo, MinioService minioService) {
        this.reclamationRepo = reclamationRepo;
        this.minioService = minioService;
    }

    /**
     * Migre tous les fichiers des réclamations existantes vers MinIO
     * @return Nombre de fichiers migrés avec succès
     */
    @Transactional
    public int migrateAllReclamationFiles() {
        log.info("Début de la migration des fichiers vers MinIO...");
        
        List<Reclamation> reclamations = reclamationRepo.findAll();
        int migratedCount = 0;
        int errorCount = 0;

        for (Reclamation reclamation : reclamations) {
            String pieceJointe = reclamation.getPieceJointe();
            if (pieceJointe != null && !pieceJointe.isEmpty()) {
                try {
                    if (migrateSingleFile(reclamation)) {
                        migratedCount++;
                        log.info("Fichier migré avec succès pour la réclamation {}: {}", 
                                reclamation.getId(), pieceJointe);
                    }
                } catch (Exception e) {
                    errorCount++;
                    log.error("Erreur lors de la migration du fichier {} pour la réclamation {}: {}", 
                            pieceJointe, reclamation.getId(), e.getMessage());
                }
            }
        }

        log.info("Migration terminée. {} fichiers migrés, {} erreurs", migratedCount, errorCount);
        return migratedCount;
    }

    /**
     * Migre un fichier spécifique d'une réclamation
     * @param reclamation La réclamation contenant le fichier à migrer
     * @return true si la migration a réussi, false sinon
     */
    private boolean migrateSingleFile(Reclamation reclamation) {
        String pieceJointe = reclamation.getPieceJointe();
        if (pieceJointe == null || pieceJointe.isEmpty()) {
            return false;
        }

        try {
            // Construire le chemin complet du fichier local
            Path localFilePath = Paths.get(uploadsBaseDir).resolve(pieceJointe);
            
            if (!Files.exists(localFilePath)) {
                log.warn("Fichier local introuvable: {}", localFilePath);
                return false;
            }

            // Lire le contenu du fichier
            byte[] fileContent = Files.readAllBytes(localFilePath);
            
            // Créer un MultipartFile temporaire pour l'upload vers MinIO
            MultipartFileWrapper multipartFile = new MultipartFileWrapper(
                localFilePath.getFileName().toString(),
                fileContent
            );

            // Upload vers MinIO avec le même préfixe
            String minioKey = minioService.uploadFile(multipartFile, "reclamations");
            
            // Mettre à jour la réclamation avec la nouvelle clé MinIO
            reclamation.setPieceJointe(minioKey);
            reclamationRepo.save(reclamation);
            
            // Supprimer le fichier local après migration réussie
            Files.deleteIfExists(localFilePath);
            
            return true;

        } catch (IOException e) {
            log.error("Erreur lors de la migration du fichier {}: {}", pieceJointe, e.getMessage());
            return false;
        }
    }

    /**
     * Wrapper simple pour MultipartFile pour la migration
     */
    private static class MultipartFileWrapper implements org.springframework.web.multipart.MultipartFile {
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
            return "application/octet-stream";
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
        public byte[] getBytes() throws IOException {
            return content;
        }

        @Override
        public java.io.InputStream getInputStream() throws IOException {
            return new java.io.ByteArrayInputStream(content);
        }

        @Override
        public void transferTo(java.io.File dest) throws IOException, IllegalStateException {
            Files.write(dest.toPath(), content);
        }
    }
}
