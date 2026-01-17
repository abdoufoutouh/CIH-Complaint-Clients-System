package com.cih.reclamation_system.backend.controllers;

import com.cih.reclamation_system.backend.service.EmailService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*")
public class TestEmailController {

    @Autowired
    private EmailService emailService;

    @GetMapping("/test-email")
    public ResponseEntity<String> testEmail(@RequestParam("to") String to) {
        try {
            emailService.sendSimpleEmail(to, "MailerSend SMTP Test", "Hello from CIH backend via MailerSend");
            return ResponseEntity.ok("Email sent to: " + to);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body("Failed: " + e.getMessage());
        }
    }

    @GetMapping("/test-credentials")
    public ResponseEntity<String> testCredentials(@RequestParam("to") String to,
                                                  @RequestParam("email") String email,
                                                  @RequestParam("pass") String pass) {
        try {
            String subject = "Vos accès CIH";
            String body = "email: " + email + "\npass: " + pass;
            emailService.sendSimpleEmail(to, subject, body);
            return ResponseEntity.ok("Credentials email sent to: " + to);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body("Failed: " + e.getMessage());
        }
    }
}

