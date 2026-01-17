package com.cih.reclamation_system.backend.controllers;

import com.cih.reclamation_system.backend.models.Admin;
import com.cih.reclamation_system.backend.repository.adminrepo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import com.cih.reclamation_system.backend.service.MinioService;
import org.springframework.http.MediaType;
import java.io.IOException;
 
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = "*")
public class AdminProfileController {

    @Autowired
    private adminrepo adminRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired(required = false)
    private MinioService minioService;

    private String getCurrentUsername() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null) return null;
        return authentication.getName();
    }

    @GetMapping("/profile")
    public ResponseEntity<?> getProfile() {
        try {
            String email = getCurrentUsername();
            if (email == null) return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Utilisateur non authentifié");
            Admin admin = adminRepository.findFirstByEmail(email);
            if (admin == null) return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Admin introuvable");

            Map<String, Object> dto = new HashMap<>();
            dto.put("id", admin.getId());
            dto.put("nom", admin.getNom());
            dto.put("prenom", admin.getPrenom());
            dto.put("email", admin.getEmail());
            dto.put("adresse", admin.getAdresse());
            dto.put("profile_image_url", admin.getProfile_image_url());
            try {
                if (minioService != null && admin.getProfile_image_url() != null && !admin.getProfile_image_url().isBlank()) {
                    String dl = minioService.getPresignedUrl(admin.getProfile_image_url());
                    dto.put("profile_image_download_url", dl);
                }
            } catch (Exception ignore) {}
            dto.put("role", admin.getRole());
            dto.put("telephone", admin.getTelephone());
            return ResponseEntity.ok(dto);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Erreur: " + e.getMessage());
        }
    }

    @PutMapping("/profile")
    public ResponseEntity<?> updateProfile(@RequestBody Admin payload) {
        try {
            String email = getCurrentUsername();
            if (email == null) return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Utilisateur non authentifié");
            Admin admin = adminRepository.findFirstByEmail(email);
            if (admin == null) return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Admin introuvable");

            // Check if email is being changed and if it already exists
            if (payload.getEmail() != null && !payload.getEmail().equals(email)) {
                Admin existingAdmin = adminRepository.findFirstByEmail(payload.getEmail());
                if (existingAdmin != null && existingAdmin.getId() != admin.getId()) {
                    return ResponseEntity.badRequest().body("Un admin avec cet email existe déjà");
                }
            }

            if (payload.getNom() != null) admin.setNom(payload.getNom());
            if (payload.getPrenom() != null) admin.setPrenom(payload.getPrenom());
            if (payload.getEmail() != null) admin.setEmail(payload.getEmail());
            if (payload.getAdresse() != null) admin.setAdresse(payload.getAdresse());
            if (payload.getProfile_image_url() != null) admin.setProfile_image_url(payload.getProfile_image_url());
            if (payload.getTelephone() != null) admin.setTelephone(payload.getTelephone());

            Admin saved = adminRepository.save(admin);
            Map<String, Object> dto = new HashMap<>();
            dto.put("id", saved.getId());
            dto.put("nom", saved.getNom());
            dto.put("prenom", saved.getPrenom());
            dto.put("email", saved.getEmail());
            dto.put("adresse", saved.getAdresse());
            dto.put("profile_image_url", saved.getProfile_image_url());
            try {
                if (minioService != null && saved.getProfile_image_url() != null && !saved.getProfile_image_url().isBlank()) {
                    String dl = minioService.getPresignedUrl(saved.getProfile_image_url());
                    dto.put("profile_image_download_url", dl);
                }
            } catch (Exception ignore) {}
            dto.put("role", saved.getRole());
            dto.put("telephone", saved.getTelephone());
            return ResponseEntity.ok(dto);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Erreur: " + e.getMessage());
        }
    }

    public static class ChangePasswordRequest {
        public String currentPassword;
        public String newPassword;
        public String getCurrentPassword() { return currentPassword; }
        public String getNewPassword() { return newPassword; }
    }

    @PutMapping("/change-password")
    public ResponseEntity<?> changePassword(@RequestBody ChangePasswordRequest request) {
        try {
            String email = getCurrentUsername();
            if (email == null) return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Utilisateur non authentifié");
            Admin admin = adminRepository.findFirstByEmail(email);
            if (admin == null) return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Admin introuvable");

            String current = request.getCurrentPassword();
            String next = request.getNewPassword();
            if (current == null || current.isBlank() || next == null || next.length() < 8) {
                return ResponseEntity.badRequest().body("Mot de passe invalide");
            }

            boolean currentMatches = false;
            try {
                currentMatches = passwordEncoder.matches(current, admin.getPassword());
            } catch (Exception ignored) {}
            // Fallback for legacy plaintext passwords stored in DB
            if (!currentMatches && admin.getPassword() != null && admin.getPassword().equals(current)) {
                currentMatches = true;
            }
            if (!currentMatches) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Mot de passe actuel incorrect");
            }

            admin.setPassword(passwordEncoder.encode(next));
            adminRepository.save(admin);
            Map<String, Object> resp = new HashMap<>();
            resp.put("success", true);
            resp.put("message", "Mot de passe mis à jour avec succès");
            return ResponseEntity.ok(resp);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Erreur: " + e.getMessage());
        }
    }

    @PostMapping(value = "/profile/photo", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<?> uploadProfilePhoto(@RequestParam("file") MultipartFile file) {
        try {
            String email = getCurrentUsername();
            if (email == null) return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Utilisateur non authentifié");
            Admin admin = adminRepository.findFirstByEmail(email);
            if (admin == null) return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Admin introuvable");

            if (file == null || file.isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of("error", "Fichier vide"));
            }

            String contentType = file.getContentType();
            if (contentType == null ||
                    !(contentType.equals("image/jpeg") || contentType.equals("image/png") || contentType.equals("image/webp"))) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body(Map.of("error", "Seuls les formats JPEG, PNG ou WebP sont autorisés"));
            }

            if (minioService == null) {
                return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                        .body(Map.of("error", "MinIO non configuré"));
            }

            String key = minioService.uploadFile(file, "profiles/admin-" + admin.getId());
            admin.setProfile_image_url(key);
            adminRepository.save(admin);

            String url = minioService.getPresignedUrl(key);
            return ResponseEntity.ok(Map.of(
                    "message", "Photo de profil mise à jour avec succès",
                    "fileName", key,
                    "downloadUrl", url
            ));
        } catch (IOException e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Erreur lors de l’upload de la photo"));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", e.getMessage()));
        }
    }
}

