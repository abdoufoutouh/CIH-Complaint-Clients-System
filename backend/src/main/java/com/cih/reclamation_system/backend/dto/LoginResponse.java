package com.cih.reclamation_system.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class LoginResponse {
    private String token;
    private String nom;
    private String prenom;
    private String role;
    private String message;
    private String profile_image_url;
    private Long userId;
} 