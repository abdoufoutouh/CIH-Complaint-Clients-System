package com.cih.reclamation_system.backend.controllers;

import com.cih.reclamation_system.backend.util.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/test")
@CrossOrigin(origins = "*")
public class TestAuthController {

    @Autowired
    private JwtUtil jwtUtil;

    @GetMapping("/admin")
    public ResponseEntity<String> testAdmin() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        return ResponseEntity.ok("Admin endpoint accessible. User: " + auth.getName() + ", Authorities: " + auth.getAuthorities());
    }

    @GetMapping("/agent")
    public ResponseEntity<String> testAgent() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        return ResponseEntity.ok("Agent endpoint accessible. User: " + auth.getName() + ", Authorities: " + auth.getAuthorities());
    }

    @GetMapping("/client")
    public ResponseEntity<String> testClient() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        return ResponseEntity.ok("Client endpoint accessible. User: " + auth.getName() + ", Authorities: " + auth.getAuthorities());
    }

    @GetMapping("/public")
    public ResponseEntity<String> testPublic() {
        return ResponseEntity.ok("Public endpoint accessible without authentication");
    }

    @GetMapping("/user-info")
    public ResponseEntity<String> getUserInfo(@RequestHeader("Authorization") String token) {
        try {
            if (token != null && token.startsWith("Bearer ")) {
                String jwt = token.substring(7);
                String username = jwtUtil.extractUsername(jwt);
                String role = jwtUtil.extractRole(jwt);
                String nom = jwtUtil.extractNom(jwt);
                String prenom = jwtUtil.extractPrenom(jwt);
                
                return ResponseEntity.ok(String.format(
                    "User Info - Username: %s, Role: %s, Nom: %s, Prénom: %s", 
                    username, role, nom, prenom
                ));
            }
            return ResponseEntity.badRequest().body("Token manquant ou invalide");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Erreur lors de l'extraction des informations: " + e.getMessage());
        }
    }
} 