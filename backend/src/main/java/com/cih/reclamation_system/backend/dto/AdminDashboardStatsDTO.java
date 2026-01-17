package com.cih.reclamation_system.backend.dto;

import lombok.Data;
import java.util.Map;

@Data
public class AdminDashboardStatsDTO {
    private long totalAgents;
    private long totalClients;
    private long totalReclamations;
    private long activeAgents;
    private Map<String, Long> reclamationsByStatus;
    private Map<String, Long> reclamationsByCategory;
    private Map<String, Long> reclamationsByPriority;
} 