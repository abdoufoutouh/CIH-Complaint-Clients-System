package com.cih.reclamation_system.backend.dto;

import com.cih.reclamation_system.backend.models.Agent;
import lombok.Data;
import java.util.List;
import java.util.Map;

@Data
public class AgentPerformanceDTO {
    private Agent agent;
    private long totalReclamations;
    private Map<String, Long> reclamationsByStatus;
    private Map<String, Long> reclamationsByCategory;
    private List<MonthlyStatDTO> monthlyStats;
} 