package com.cih.reclamation_system.backend.dto;

import lombok.Data;

@Data
public class AgentStatsDTO {
    private AgentDTO agent; // lightweight DTO to avoid lazy serialization issues
    private long totalReclamations;
    private long resolvedReclamations;
    private double resolutionRate;
}