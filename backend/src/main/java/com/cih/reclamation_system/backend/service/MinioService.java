package com.cih.reclamation_system.backend.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import software.amazon.awssdk.auth.credentials.AwsBasicCredentials;
import software.amazon.awssdk.auth.credentials.StaticCredentialsProvider;
import software.amazon.awssdk.regions.Region;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.GetObjectRequest;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;
import software.amazon.awssdk.services.s3.presigner.S3Presigner;
import software.amazon.awssdk.services.s3.presigner.model.PresignedGetObjectRequest;
import software.amazon.awssdk.services.s3.presigner.model.PresignedGetObjectRequest.Builder;
import software.amazon.awssdk.core.sync.RequestBody;

import java.io.IOException;
import java.net.URI;
import java.time.Duration;
import java.util.UUID;

/**
 * Service responsable de la gestion des fichiers avec MinIO.
 *
 * Normes respectées :
 * - Séparation claire : uniquement la logique métier de stockage et téléchargement.
 * - Sécurité : credentials injectés, jamais hardcodés.
 * - DRY : upload et génération de liens centralisés ici, réutilisables partout.
 * - Testabilité : peut être mocké dans des tests unitaires.
 * - Lisibilité / Maintenabilité : code clair avec commentaires.
 */
@Service
public class MinioService {

    private final S3Client s3Client;
    private final String bucket;
    private final String minioUrl;
    private final String accessKey;
    private final String secretKey;

    public MinioService(
            S3Client s3Client,
            @Value("${minio.bucket}") String bucket,
            @Value("${minio.url}") String minioUrl,
            @Value("${minio.access-key}") String accessKey,
            @Value("${minio.secret-key}") String secretKey
    ) {
        this.s3Client = s3Client;
        this.bucket = bucket;
        this.minioUrl = minioUrl;
        this.accessKey = accessKey;
        this.secretKey = secretKey;
    }


    /**
     * Upload d'un fichier vers MinIO (sans prefix).
     * @param file Fichier reçu du client
     * @return Nom unique du fichier stocké
     */
    public String uploadFile(MultipartFile file) throws IOException {
        String uniqueFileName = UUID.randomUUID() + "_" + file.getOriginalFilename();

        PutObjectRequest putRequest = PutObjectRequest.builder()
                .bucket(bucket)
                .key(uniqueFileName)
                .contentType(file.getContentType())
                .build();

        s3Client.putObject(putRequest, RequestBody.fromBytes(file.getBytes()));

        return uniqueFileName; // ce nom sera stocké dans pieceJointe
    }

    /**
     * Upload d'un fichier vers MinIO avec prefix (organisation par "dossier").
     * Exemple:
     *   prefix = "profiles/client-12"
     *   => profiles/client-12/uuid_filename.png
     *
     * @param file   Fichier reçu du client
     * @param prefix Préfixe logique (ex: "profiles/client-12", "reclamations/45")
     * @return clé complète du fichier stocké
     */
    public String uploadFile(MultipartFile file, String prefix) throws IOException {
        String uniqueFileName = prefix + "/" + UUID.randomUUID() + "_" + file.getOriginalFilename();

        PutObjectRequest putRequest = PutObjectRequest.builder()
                .bucket(bucket)
                .key(uniqueFileName)
                .contentType(file.getContentType())
                .build();

        s3Client.putObject(putRequest, RequestBody.fromBytes(file.getBytes()));

        return uniqueFileName; // clé complète (avec prefix)
    }

    /**
     * Génère une URL sécurisée (valable 10 minutes) pour télécharger un fichier depuis MinIO.
     * @param fileName Nom du fichier (clé stockée dans pieceJointe ou profile_image_url)
     * @return URL sécurisée
     */
    public String getPresignedUrl(String fileName) {
        try {
            System.out.println("Generating presigned URL for fileName: " + fileName);
            System.out.println("Bucket: " + bucket);
            System.out.println("MinIO URL: " + minioUrl);
            
            try (S3Presigner presigner = S3Presigner.builder()
                    .endpointOverride(URI.create(minioUrl))
                    .credentialsProvider(
                            StaticCredentialsProvider.create(AwsBasicCredentials.create(accessKey, secretKey))
                    )
                    .region(Region.US_EAST_1)
                    .build()) {

                GetObjectRequest getRequest = GetObjectRequest.builder()
                        .bucket(bucket)
                        .key(fileName)
                        .build();

                PresignedGetObjectRequest presignedRequest = presigner.presignGetObject(
                        Builder -> Builder.getObjectRequest(getRequest)
                                .signatureDuration(Duration.ofMinutes(10))
                );

                String url = presignedRequest.url().toString();
                System.out.println("Generated presigned URL: " + url);
                return url;
            }
        } catch (Exception e) {
            System.err.println("Error generating presigned URL for fileName: " + fileName);
            System.err.println("Error details: " + e.getMessage());
            e.printStackTrace();
            throw new RuntimeException("Failed to generate presigned URL for file: " + fileName, e);
        }
    }

    /**
     * Supprime un fichier depuis MinIO.
     * @param fileName Nom du fichier (clé stockée dans pieceJointe ou profile_image_url)
     * @throws RuntimeException si la suppression échoue
     */
    public void deleteFile(String fileName) {
        try {
            s3Client.deleteObject(builder -> builder
                    .bucket(bucket)
                    .key(fileName)
                    .build());
            System.out.println("File deleted successfully: " + fileName);
        } catch (Exception e) {
            System.err.println("Error deleting file: " + fileName);
            System.err.println("Error details: " + e.getMessage());
            e.printStackTrace();
            throw new RuntimeException("Failed to delete file: " + fileName, e);
        }
    }
}
