package com.cih.reclamation_system.backend.controllers;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/test")
@CrossOrigin(origins = "*")
public class TestController {

    @Autowired
    private PasswordEncoder passwordEncoder;

    @GetMapping("/bcrypt")
    public String testBcrypt() {
        String password = "password123";
        String hash = passwordEncoder.encode(password);
        boolean matches = passwordEncoder.matches(password, hash);
        
        return String.format("""
            Test BCrypt:
            Password: %s
            Hash: %s
            Matches: %s
            """, password, hash, matches);
    }

    @GetMapping("/bcrypt-match")
    public String testBcryptMatch() {
        String password = "password123";
        String oldHash = "$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi";
        String newHash = "$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iKTVEFDa";
        
        boolean oldMatches = passwordEncoder.matches(password, oldHash);
        boolean newMatches = passwordEncoder.matches(password, newHash);
        
        return String.format("""
            Test BCrypt Match:
            Password: %s
            Old Hash: %s
            Old Matches: %s
            New Hash: %s
            New Matches: %s
            """, password, oldHash, oldMatches, newHash, newMatches);
    }
}
