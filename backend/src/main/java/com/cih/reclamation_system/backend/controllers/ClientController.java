package com.cih.reclamation_system.backend.controllers;
import com.cih.reclamation_system.backend.dto.ComplaintHistoryDTO;
import com.cih.reclamation_system.backend.dto.PaginatedResponseDTO;
import com.cih.reclamation_system.backend.dto.request.ReclamationSubmitDTO;
import com.cih.reclamation_system.backend.dto.response.ReclamationnDTO;
import com.cih.reclamation_system.backend.exception.BadRequestException;
import com.cih.reclamation_system.backend.exception.ConflictException;
import com.cih.reclamation_system.backend.exception.NotFoundException;
import com.cih.reclamation_system.backend.models.Client;
import com.cih.reclamation_system.backend.models.Etat;
import com.cih.reclamation_system.backend.models.Reclamation;
import com.cih.reclamation_system.backend.repository.ClientRepo;
import com.cih.reclamation_system.backend.service.ReclamationService;
import com.cih.reclamation_system.backend.util.JwtUtil;
import com.fasterxml.jackson.annotation.JsonInclude;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import com.cih.reclamation_system.backend.service.MinioService;
import com.cih.reclamation_system.backend.config.ComplaintLimitProperties;
import com.cih.reclamation_system.backend.repository.ReclamationRepo;
import java.io.IOException;
import java.util.ArrayList;
import java.util.Date;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/clients")
@CrossOrigin(origins = "*")
public class ClientController {

    @Autowired
    private ReclamationService reclamationService;

    @Autowired
    private ClientRepo clientRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtUtil jwtUtil;

    @Autowired
    private com.cih.reclamation_system.backend.repository.ReponseRepo reponseRepo;
    @Autowired
    private MinioService minioService;

    @Autowired
    private ComplaintLimitProperties complaintLimitProperties;

    @Autowired
    private ReclamationRepo reclamationRepo;

    @GetMapping("/dashboard/client")
    public String dashboard() {
        return "Bienvenue Client !";
    }

    // Diagnostic: Inspect daily count and window used by backend for the given client
    @GetMapping("/{clientId}/reclamations/daily-limit-status")
    public ResponseEntity<Map<String, Object>> getDailyLimitStatus(@PathVariable Long clientId) {
        java.time.ZoneId morocco = java.time.ZoneId.of("Africa/Casablanca");
        java.time.LocalDate today = java.time.ZonedDateTime.now(morocco).toLocalDate();
        java.time.ZonedDateTime startZdt = today.atStartOfDay(morocco);
        java.time.ZonedDateTime nextStartZdt = today.plusDays(1).atStartOfDay(morocco);
        Date startDate = Date.from(startZdt.toInstant());
        Date endDate = Date.from(nextStartZdt.toInstant());

        long todaysCount = reclamationRepo.countByClientIdAndDateBetween(clientId, startDate, endDate);
        int limit = complaintLimitProperties != null && complaintLimitProperties.getPerClientPerDay() > 0
                ? complaintLimitProperties.getPerClientPerDay()
                : 3;

        Map<String, Object> body = new HashMap<>();
        body.put("clientId", clientId);
        body.put("start", startDate);
        body.put("endExclusive", endDate);
        body.put("countToday", todaysCount);
        body.put("limit", limit);
        return ResponseEntity.ok(body);
    }

    // Get client profile by ID
    @GetMapping("/{clientId}")
    public ResponseEntity<Client> getClientProfile(@PathVariable Long clientId) {
        try {
            Client client = clientRepository.findById(clientId).orElse(null);
            if (client == null) {
                return ResponseEntity.notFound().build();
            }
            return ResponseEntity.ok(client);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    // Get client's reclamations
    @GetMapping("/{clientId}/reclamations")
    @JsonInclude(JsonInclude.Include.NON_NULL)
    public ResponseEntity<List<Reclamation>> getClientReclamations(@PathVariable Long clientId) {
        try {
            List<Reclamation> reclamations = reclamationService.getReclamationsByClient(clientId);
            return ResponseEntity.ok(reclamations);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    // Get client's active reclamations (EN_ATTENTE and EN_COURS only)
    @GetMapping("/{clientId}/reclamations/actives")
    @JsonInclude(JsonInclude.Include.NON_NULL)
    public ResponseEntity<List<Reclamation>> getClientActiveReclamations(@PathVariable Long clientId) {
        try {
            List<Reclamation> activeReclamations = reclamationService.getActiveReclamationsByClient(clientId);
            return ResponseEntity.ok(activeReclamations);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    // Get client's resolved complaints responses (subject + meta)
    @GetMapping("/{clientId}/reclamations/responses")
    public ResponseEntity<List<com.cih.reclamation_system.backend.dto.ReclamationResponseDTO>> getClientResponses(
            @PathVariable Long clientId,
            @RequestParam(required = false, defaultValue = "true") boolean includeRead) {
        try {
            List<com.cih.reclamation_system.backend.dto.ReclamationResponseDTO> responses =
                    reclamationService.getResponsesForClient(clientId, includeRead);
            return ResponseEntity.ok(responses);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    // Mark response as read
    @PutMapping("/{clientId}/reclamations/{reclamationId}/response/read")
    public ResponseEntity<Map<String, String>> markResponseAsRead(
            @PathVariable Long clientId,
            @PathVariable Long reclamationId) {
        try {
            // Verify the reclamation belongs to the client (allow any status)
            List<Reclamation> clientReclamations = reclamationService.getReclamationsByClient(clientId);
            boolean reclamationExists = clientReclamations.stream()
                    .anyMatch(r -> r.getId().equals(reclamationId));

            if (!reclamationExists) {
                Map<String, String> response = new HashMap<>();
                response.put("message", "Reclamation not found for this client");
                return ResponseEntity.notFound().build();
            }

            // Mark response as read
            var reponseOpt = reponseRepo.findByReclamation_Id(reclamationId);
            if (reponseOpt.isPresent()) {
                var reponse = reponseOpt.get();
                System.out.println("DEBUG: Before update - isRead = " + reponse.getIsRead());
                reponse.setIsRead(true);
                System.out.println("DEBUG: After set - isRead = " + reponse.getIsRead());
                var savedReponse = reponseRepo.save(reponse);
                System.out.println("DEBUG: After save - isRead = " + savedReponse.getIsRead());

                Map<String, String> response = new HashMap<>();
                response.put("message", "Response marked as read successfully");
                return ResponseEntity.ok(response);
            } else {
                Map<String, String> response = new HashMap<>();
                response.put("message", "Response not found");
                return ResponseEntity.notFound().build();
            }

        } catch (Exception e) {
            Map<String, String> response = new HashMap<>();
            response.put("message", "Error marking response as read");
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    // Get all client's responses (including read ones) for history
    @GetMapping("/{clientId}/reclamations/responses/all")
    public ResponseEntity<List<com.cih.reclamation_system.backend.dto.ReclamationResponseDTO>> getAllClientResponses(
            @PathVariable Long clientId) {
        try {
            List<Reclamation> all = reclamationService.getReclamationsByClient(clientId);
            List<com.cih.reclamation_system.backend.dto.ReclamationResponseDTO> dtos = new ArrayList<>();

            for (Reclamation r : all) {
                if (r.getEtat() == Etat.RESOLUE || r.getEtat() == Etat.EN_COURS) {
                    var reponseOpt = reponseRepo.findByReclamation_Id(r.getId());
                    if (reponseOpt.isPresent()) {
                        var rep = reponseOpt.get();
                        dtos.add(new com.cih.reclamation_system.backend.dto.ReclamationResponseDTO(
                                r.getId(),
                                rep.getSubject(),
                                rep.getDescription(),
                                rep.getAttachmentUrl(),
                                rep.getAttachmentFileName(),
                                rep.getUpdatedAt(),
                                rep.getIsRead(),
                                r.getEtat()
                        ));
                    }
                }
            }

            // Sort by updatedAt desc, nulls last
            dtos.sort((a, b) -> {
                if (a.getUpdatedAt() == null && b.getUpdatedAt() == null) return 0;
                if (a.getUpdatedAt() == null) return 1;
                if (b.getUpdatedAt() == null) return -1;
                return b.getUpdatedAt().compareTo(a.getUpdatedAt());
            });

            return ResponseEntity.ok(dtos);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    // Test endpoint to check response status
    @GetMapping("/{clientId}/reclamations/{reclamationId}/response/status")
    public ResponseEntity<Map<String, Object>> getResponseStatus(
            @PathVariable Long clientId,
            @PathVariable Long reclamationId) {
        try {
            var reponseOpt = reponseRepo.findByReclamation_Id(reclamationId);
            if (reponseOpt.isPresent()) {
                var reponse = reponseOpt.get();
                Map<String, Object> response = new HashMap<>();
                response.put("reclamationId", reclamationId);
                response.put("isRead", reponse.getIsRead());
                response.put("subject", reponse.getSubject());
                response.put("updatedAt", reponse.getUpdatedAt());
                return ResponseEntity.ok(response);
            } else {
                Map<String, Object> response = new HashMap<>();
                response.put("message", "Response not found");
                return ResponseEntity.notFound().build();
            }
        } catch (Exception e) {
            Map<String, Object> response = new HashMap<>();
            response.put("message", "Error getting response status");
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    // Reset all responses to unread for testing purposes
    @PostMapping("/{clientId}/reclamations/responses/reset")
    public ResponseEntity<Map<String, String>> resetAllResponsesToUnread(
            @PathVariable Long clientId) {
        try {
            List<Reclamation> all = reclamationService.getReclamationsByClient(clientId);
            int resetCount = 0;

            for (Reclamation r : all) {
                if (r.getEtat() == Etat.RESOLUE) {
                    var reponseOpt = reponseRepo.findByReclamation_Id(r.getId());
                    if (reponseOpt.isPresent()) {
                        var reponse = reponseOpt.get();
                        reponse.setIsRead(false);
                        reponseRepo.save(reponse);
                        resetCount++;
                    }
                }
            }

            Map<String, String> response = new HashMap<>();
            response.put("message", "Reset " + resetCount + " responses to unread status");
            return ResponseEntity.ok(response);

        } catch (Exception e) {
            Map<String, String> response = new HashMap<>();
            response.put("message", "Error resetting responses");
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }
    @PostMapping("/{clientId}/profile-photo")
    public ResponseEntity<Map<String, String>> updateProfilePhoto(
        @PathVariable Long clientId,
        @RequestParam("file") MultipartFile file
    ) {
    try {
        Client client = clientRepository.findById(clientId).orElse(null);
        if (client == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("error", "Client not found"));
        }

        // Vérification du type de fichier (seulement images)
        String contentType = file.getContentType();
        if (contentType == null ||
           !(contentType.equals("image/jpeg") || contentType.equals("image/png"))) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", "Only JPEG and PNG images are allowed"));
        }

        // Upload to MinIO with organized prefix
        String uploadedFileKey = minioService.uploadFile(file, "profiles/client-" + clientId);

        // Mettre à jour l’entité client
        client.setProfile_image_url(uploadedFileKey);
        clientRepository.save(client);

        // Générer une URL temporaire de consultation
        String url = minioService.getPresignedUrl(uploadedFileKey);

        return ResponseEntity.ok(Map.of(
                "message", "Photo de profil mise à jour avec succès",
                "fileName", uploadedFileKey,
                "downloadUrl", url
        ));

    } catch (IOException e) {
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("error", "Erreur lors de l’upload de la photo"));
    }
}

    // Test endpoint to check native query directly
    @GetMapping("/{clientId}/reclamations/responses/test-native")
    public ResponseEntity<?> testNativeQuery(@PathVariable Long clientId) {
        try {
            System.out.println("🧪 TEST: Testing native query for client " + clientId);
            List<Object[]> results = reponseRepo.findUnreadResponsesForClient(clientId);
            System.out.println("🧪 TEST: Native query returned " + results.size() + " results");

            List<Map<String, Object>> response = new ArrayList<>();
            for (Object[] row : results) {
                Map<String, Object> item = new HashMap<>();
                item.put("reclamationId", ((Number) row[0]).longValue());
                item.put("subject", row[1]);
                item.put("description", row[2]);
                item.put("attachmentUrl", row[3]);
                item.put("attachmentFileName", row[4]);
                item.put("updatedAt", row[5]);
                item.put("isRead", row[6]);
                response.add(item);
            }

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            System.out.println("🧪 TEST: Error in native query: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(500).body("Error: " + e.getMessage());
        }
    }

    // Get client's complaint history with pagination and filters
    @GetMapping("/reclamations/history")
    public ResponseEntity<PaginatedResponseDTO<ComplaintHistoryDTO>> getComplaintHistory(
            HttpServletRequest request,
            @RequestParam(value = "status", required = false) String status,
            @RequestParam(value = "startDate", required = false) String startDate,
            @RequestParam(value = "endDate", required = false) String endDate,
            @RequestParam(value = "search", required = false) String search,
            @RequestParam(value = "page", defaultValue = "0") int page,
            @RequestParam(value = "size", defaultValue = "10") int size) {

        try {
            // Extract client ID from JWT token
            String authHeader = request.getHeader("Authorization");
            if (authHeader == null || !authHeader.startsWith("Bearer ")) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
            }

            String token = authHeader.substring(7);
            Long clientId = jwtUtil.extractUserId(token);

            if (clientId == null) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
            }

            // Parse status enum if provided
            Etat statusEnum = null;
            if (status != null && !status.trim().isEmpty()) {
                try {
                    statusEnum = Etat.valueOf(status.toUpperCase());
                    // Only allow RESOLUE and REFUSER statuses
                    if (statusEnum != Etat.RESOLUE && statusEnum != Etat.REFUSER) {
                        return ResponseEntity.badRequest().build();
                    }
                } catch (IllegalArgumentException e) {
                    return ResponseEntity.badRequest().build();
                }
            }

            // Parse dates if provided
            Date startDateObj = null;
            Date endDateObj = null;

            if (startDate != null && !startDate.trim().isEmpty()) {
                try {
                    startDateObj = new java.text.SimpleDateFormat("yyyy-MM-dd").parse(startDate);
                } catch (Exception e) {
                    return ResponseEntity.badRequest().build();
                }
            }

            if (endDate != null && !endDate.trim().isEmpty()) {
                try {
                    endDateObj = new java.text.SimpleDateFormat("yyyy-MM-dd").parse(endDate);
                } catch (Exception e) {
                    return ResponseEntity.badRequest().build();
                }
            }

            // Validate date range
            if (startDateObj != null && endDateObj != null && startDateObj.after(endDateObj)) {
                return ResponseEntity.badRequest().build();
            }

            // Get complaint history
            PaginatedResponseDTO<ComplaintHistoryDTO> history = reclamationService.getComplaintHistory(
                    clientId, statusEnum, startDateObj, endDateObj, search, page, size);

            return ResponseEntity.ok(history);

        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    // Update client profile
    @PutMapping("/{clientId}/profile")
    public ResponseEntity<Client> updateProfile(
            @PathVariable Long clientId,
            @RequestBody Client updatedClient) {

        try {
            Client client = clientRepository.findById(clientId).orElse(null);
            if (client == null) {
                return ResponseEntity.notFound().build();
            }

            // Update allowed fields only
            if (updatedClient.getNom() != null) {
                client.setNom(updatedClient.getNom());
            }
            if (updatedClient.getPrenom() != null) {
                client.setPrenom(updatedClient.getPrenom());
            }
            if (updatedClient.getEmail() != null) {
                client.setEmail(updatedClient.getEmail());
            }
            if (updatedClient.getTelephone() != null) {
                client.setTelephone(updatedClient.getTelephone());
            }
            if (updatedClient.getAdresse() != null) {
                client.setAdresse(updatedClient.getAdresse());
            }
            if (updatedClient.getProfile_image_url() != null) {
                client.setProfile_image_url(updatedClient.getProfile_image_url());
            }

            Client savedClient = clientRepository.save(client);
            return ResponseEntity.ok(savedClient);

        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    // Change password endpoint
    @PutMapping("/{clientId}/change-password")
    public ResponseEntity<Map<String, String>> changePassword(
            @PathVariable Long clientId,
            @RequestBody Map<String, String> request) {

        try {
            String currentPassword = request.get("currentPassword");
            String newPassword = request.get("newPassword");

            if (currentPassword == null || newPassword == null) {
                Map<String, String> response = new HashMap<>();
                response.put("message", "Current password and new password are required");
                return ResponseEntity.badRequest().body(response);
            }

            Client client = clientRepository.findById(clientId).orElse(null);
            if (client == null) {
                Map<String, String> response = new HashMap<>();
                response.put("message", "Client not found");
                return ResponseEntity.notFound().build();
            }

            // Verify current password
            if (!passwordEncoder.matches(currentPassword, client.getPassword())) {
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
            if (passwordEncoder.matches(newPassword, client.getPassword())) {
                Map<String, String> response = new HashMap<>();
                response.put("message", "New password must be different from current password");
                return ResponseEntity.badRequest().body(response);
            }

            // Update password
            client.setPassword(passwordEncoder.encode(newPassword));
            clientRepository.save(client);

            Map<String, String> response = new HashMap<>();
            response.put("message", "Password changed successfully");
            return ResponseEntity.ok(response);

        } catch (Exception e) {
            Map<String, String> response = new HashMap<>();
            response.put("message", "Error changing password");
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    // Save notification preferences
    @PutMapping("/{clientId}/notifications")
    public ResponseEntity<Map<String, String>> saveNotificationPreferences(
            @PathVariable Long clientId,
            @RequestBody Map<String, Boolean> preferences) {

        try {
            // For now, we'll just return success
            // In a real implementation, you would save these to a database
            Map<String, String> response = new HashMap<>();
            response.put("message", "Notification preferences saved successfully");
            return ResponseEntity.ok(response);

        } catch (Exception e) {
            Map<String, String> response = new HashMap<>();
            response.put("message", "Error saving notification preferences");
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }


    //Multipart endpoint (payload + optional file)
    @PostMapping(
            value = "/{clientId}/reclamations/submit",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public ResponseEntity<ReclamationnDTO> submitReclamationMultipart(
            @PathVariable Long clientId,
            @Valid @RequestPart("payload") ReclamationSubmitDTO payload,
            @RequestPart(value = "file", required = false) MultipartFile file
    ) {
        // Security/consistency: ensure the path id == payload id
        if (!clientId.equals(payload.getClientId())) {
            throw new BadRequestException("clientId in path and payload must match");
        }
        // Controller guard: daily limit pre-check
        java.time.ZoneId morocco = java.time.ZoneId.of("Africa/Casablanca");
        java.time.LocalDate today = java.time.ZonedDateTime.now(morocco).toLocalDate();
        java.time.ZonedDateTime startZdt = today.atStartOfDay(morocco);
        java.time.ZonedDateTime nextStartZdt = today.plusDays(1).atStartOfDay(morocco);
        Date startDate = Date.from(startZdt.toInstant());
        Date endDate = Date.from(nextStartZdt.toInstant());
        long todaysCount = reclamationRepo.countByClientIdAndDateBetween(clientId, startDate, endDate);
        int limit = complaintLimitProperties != null && complaintLimitProperties.getPerClientPerDay() > 0
                ? complaintLimitProperties.getPerClientPerDay()
                : 3;
        if (todaysCount >= limit) {
            var midnight = today.plusDays(1).atStartOfDay(morocco).toInstant();
            throw new com.cih.reclamation_system.backend.exception.DailyLimitExceededException(
                    "Daily limit exceeded", limit, midnight);
        }

        ReclamationnDTO dto = reclamationService.submitReclamation(payload, file);
        return ResponseEntity.status(HttpStatus.CREATED).body(dto);
    }

    //JSON-only endpoint (no file)
    @PostMapping(
            value = "/{clientId}/reclamations/submit",
            consumes = MediaType.APPLICATION_JSON_VALUE
    )
    public ResponseEntity<ReclamationnDTO> submitReclamationJson(
            @PathVariable Long clientId,
            @Valid @RequestBody ReclamationSubmitDTO payload
    ) {
        if (!clientId.equals(payload.getClientId())) {
            throw new BadRequestException("clientId in path and payload must match");
        }
        // Controller guard: daily limit pre-check
        java.time.ZoneId morocco = java.time.ZoneId.of("Africa/Casablanca");
        java.time.LocalDate today = java.time.ZonedDateTime.now(morocco).toLocalDate();
        java.time.ZonedDateTime startZdt = today.atStartOfDay(morocco);
        java.time.ZonedDateTime nextStartZdt = today.plusDays(1).atStartOfDay(morocco);
        Date startDate = Date.from(startZdt.toInstant());
        Date endDate = Date.from(nextStartZdt.toInstant());
        long todaysCount = reclamationRepo.countByClientIdAndDateBetween(clientId, startDate, endDate);
        int limit = complaintLimitProperties != null && complaintLimitProperties.getPerClientPerDay() > 0
                ? complaintLimitProperties.getPerClientPerDay()
                : 3;
        if (todaysCount >= limit) {
            var midnight = today.plusDays(1).atStartOfDay(morocco).toInstant();
            throw new com.cih.reclamation_system.backend.exception.DailyLimitExceededException(
                    "Daily limit exceeded", limit, midnight);
        }
        ReclamationnDTO dto = reclamationService.submitReclamation(payload, null);
        return ResponseEntity.status(HttpStatus.CREATED).body(dto);
    }

    @ExceptionHandler(NotFoundException.class)
    public ResponseEntity<Map<String, String>> handleNotFound(NotFoundException ex) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(Map.of("error", ex.getMessage()));
    }

    @ExceptionHandler(ConflictException.class)
    public ResponseEntity<Map<String, String>> handleConflict(ConflictException ex) {
        return ResponseEntity.status(HttpStatus.CONFLICT)
                .body(Map.of("error", ex.getMessage()));
    }

    @ExceptionHandler(BadRequestException.class)
    public ResponseEntity<Map<String, String>> handleBadRequest(BadRequestException ex) {
        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(Map.of("error", ex.getMessage()));
    }






}
