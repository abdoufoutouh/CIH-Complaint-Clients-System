package com.cih.reclamation_system.backend.controllers;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.cih.reclamation_system.backend.dto.LoginRequest;
import com.cih.reclamation_system.backend.dto.LoginResponse;
import com.cih.reclamation_system.backend.dto.request.ClientSignupRequest;
import com.cih.reclamation_system.backend.models.Admin;
import com.cih.reclamation_system.backend.models.Agent;
import com.cih.reclamation_system.backend.models.Client;
import com.cih.reclamation_system.backend.models.Role;
import com.cih.reclamation_system.backend.repository.ClientRepo;
import com.cih.reclamation_system.backend.service.CustomUserDetailsService;
import com.cih.reclamation_system.backend.util.JwtUtil;
import org.springframework.security.crypto.password.PasswordEncoder;

@RestController
@RequestMapping("/auth")
@CrossOrigin(origins = "*")
public class AuthController {

    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private CustomUserDetailsService userDetailsService;

    @Autowired
    private JwtUtil jwtUtil;

    @Autowired
    private ClientRepo clientRepo;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest loginRequest) {
        try {
            System.out.println("=== LOGIN ATTEMPT ===");
            String rawEmail = loginRequest.getEmail();
            String normalizedEmail = rawEmail == null ? null : rawEmail.trim().toLowerCase();
            System.out.println("Email: " + normalizedEmail);
            
            // Use Spring Security's AuthenticationManager for authentication
            Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(normalizedEmail, loginRequest.getPassword())
            );

            System.out.println("Authentication successful for: " + normalizedEmail);
            
            // Get the authenticated user details
            UserDetails userDetails = (UserDetails) authentication.getPrincipal();
            
            // Récupérer les informations de l'utilisateur
            Object user = userDetailsService.getUserByEmail(normalizedEmail);
            String nom = "";
            String prenom = "";
            String role = "";
            String profile_image_url = "";
            Long userId = null;

            if (user instanceof Admin) {
                Admin adminUser = (Admin) user;
                nom = adminUser.getNom();
                prenom = adminUser.getPrenom();
                role = "ROLE_" + adminUser.getRole().name();
                userId = adminUser.getId();
                profile_image_url = adminUser.getProfile_image_url();
            } else if (user instanceof Agent) {
                Agent agentUser = (Agent) user;
                nom = agentUser.getNom();
                prenom = agentUser.getPrenom();
                role = "ROLE_" + agentUser.getRole().name();
                profile_image_url = agentUser.getProfile_image_url();
                userId = agentUser.getId();
            } else if (user instanceof Client) {
                Client clientUser = (Client) user;
                nom = clientUser.getNom();
                prenom = clientUser.getPrenom();
                role = "ROLE_" + clientUser.getRole().name();
                profile_image_url = clientUser.getProfile_image_url();
                userId = clientUser.getId();
            }

            // Générer le token JWT
            String token = jwtUtil.generateToken(userDetails, role, nom, prenom, userId);

            // Créer la réponse
            LoginResponse response = new LoginResponse();
            response.setToken(token);
            response.setNom(nom);
            response.setPrenom(prenom);
            response.setRole(role);
            response.setProfile_image_url(profile_image_url);
            response.setUserId(userId);
            response.setMessage("Bienvenue " + prenom + " " + nom + ", vous êtes connecté en tant que " + role);

            System.out.println("Login successful for: " + normalizedEmail + " with role: " + role);
            return ResponseEntity.ok(response);

        } catch (BadCredentialsException e) {
            System.out.println("Bad credentials for: " + (loginRequest.getEmail() == null ? "null" : loginRequest.getEmail().trim().toLowerCase()));
            return ResponseEntity.badRequest().body("Email ou mot de passe incorrect");
        } catch (Exception e) {
            System.out.println("Login error: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.badRequest().body("Erreur lors de l'authentification: " + e.getMessage());
        }
    }

    @GetMapping("/validate")
    public ResponseEntity<?> validateToken(@RequestHeader("Authorization") String token) {
        try {
            if (token != null && token.startsWith("Bearer ")) {
                String jwt = token.substring(7);
                String username = jwtUtil.extractUsername(jwt);
                UserDetails userDetails = userDetailsService.loadUserByUsername(username);
                
                if (jwtUtil.validateToken(jwt, userDetails)) {
                    return ResponseEntity.ok("Token valide");
                }
            }
            return ResponseEntity.badRequest().body("Token invalide");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Token invalide");
        }
    }

    @PostMapping("/signup")
    public ResponseEntity<?> signup(@RequestBody ClientSignupRequest signupRequest) {
        try {
            // Normalize email
            String normalizedEmail = signupRequest.getEmail() == null ? null : signupRequest.getEmail().trim().toLowerCase();

            // Check if email already exists
            if (clientRepo.findFirstByEmailIgnoreCase(normalizedEmail) != null || clientRepo.findFirstByPersonalEmailIgnoreCase(normalizedEmail) != null) {
                return ResponseEntity.badRequest().body("Un compte avec cet email existe déjà");
            }

            // Create new client
            Client client = new Client();
            client.setNom(signupRequest.getNom());
            client.setPrenom(signupRequest.getPrenom());
            client.setEmail(normalizedEmail);
            client.setPersonalEmail(normalizedEmail); // Set personal email same as email
            client.setPassword(passwordEncoder.encode(signupRequest.getPassword()));
            client.setTelephone(signupRequest.getTelephone());
            client.setAdresse(signupRequest.getAdresse());
            client.setRole(Role.CLIENT);

            // Save client
            Client savedClient = clientRepo.save(client);

            return ResponseEntity.ok("Compte créé avec succès");

        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Erreur lors de la création du compte: " + e.getMessage());
        }
    }
} 