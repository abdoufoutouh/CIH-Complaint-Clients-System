package com.cih.reclamation_system.backend.controllers;

import com.cih.reclamation_system.backend.service.EmailService_Clientmessage;
import jakarta.mail.MessagingException;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/dev")
public class DevMailController {

    private final EmailService_Clientmessage emailService;

    public DevMailController(EmailService_Clientmessage emailService) {
        this.emailService = emailService;
    }

    @PostMapping("/test-email")
    public ResponseEntity<Map<String, String>> sendTestEmail(@RequestBody Map<String, String> body) {
        String to = body.get("to");
        String subject = body.getOrDefault("subject", "Test mail CIH");
        String preview = body.getOrDefault("preview", "Test preview body");
        Long recId = null;
        try {
            String recStr = body.get("reclamationId");
            if (recStr != null) recId = Long.valueOf(recStr);
        } catch (Exception ignored) {}

        if (to == null || to.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("error", "'to' is required"));
        }
        try {
            emailService.sendAgentReplyReminderToClient(to, recId != null ? recId : 0L, subject, preview);
            return ResponseEntity.ok(Map.of("status", "sent", "to", to));
        } catch (MessagingException e) {
            return ResponseEntity.internalServerError().body(Map.of("error", e.getMessage()));
        }
    }
}
