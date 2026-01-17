package com.cih.reclamation_system.backend.controllers;
import com.cih.reclamation_system.backend.config.ComplaintLimitProperties;
import com.cih.reclamation_system.backend.service.ComplaintRateLimitService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;


@RestController
@RequestMapping("/api/test")
@CrossOrigin(origins = "*")
public class RateLimitTestController {

    @Autowired
    private ComplaintRateLimitService rateLimitService;

    @Autowired
    private ComplaintLimitProperties limitProperties;

    @GetMapping("/rate-limit-status/{clientId}")
    public ResponseEntity<Map<String, Object>> getRateLimitStatus(
            @PathVariable Long clientId,
            @RequestParam String category) {
        
        Map<String, Object> response = new HashMap<>();
        
        try {
            int used = rateLimitService.getCountForToday(clientId, category);
            int limit = limitProperties.getPerCategoryPerDay();
            int remaining = rateLimitService.getRemainingCount(clientId, category);
            
            response.put("clientId", clientId);
            response.put("category", category);
            response.put("used", used);
            response.put("remaining", remaining);
            response.put("limit", limit);
            
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            response.put("error", "ERROR");
            response.put("message", e.getMessage());
            return ResponseEntity.status(500).body(response);
        }
    }
    

    @PostMapping("/set-rate-limit/{clientId}")
    public ResponseEntity<Map<String, Object>> setRateLimitCount(
            @PathVariable Long clientId,
            @RequestParam String category,
            @RequestParam int count) {
        
        Map<String, Object> response = new HashMap<>();
        
        try {
            // This is a test endpoint - in production, you'd want proper security
            // For now, we'll just return the current status
            int currentUsed = rateLimitService.getCountForToday(clientId, category);
            int limit = limitProperties.getPerCategoryPerDay();
            
            response.put("message", "Current count retrieved");
            response.put("clientId", clientId);
            response.put("category", category);
            response.put("currentCount", currentUsed);
            response.put("limit", limit);
            
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            response.put("error", "ERROR");
            response.put("message", e.getMessage());
            return ResponseEntity.status(500).body(response);
        }
    }
}
