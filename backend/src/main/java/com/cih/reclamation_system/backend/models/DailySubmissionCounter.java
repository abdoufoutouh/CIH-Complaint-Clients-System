package com.cih.reclamation_system.backend.models;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

import java.time.LocalDate;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
@Table(name = "daily_submission_counter")
public class DailySubmissionCounter {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "client_id", nullable = false)
    private Long clientId;
    
    @Column(name = "category_code", nullable = false, length = 50)
    private String categoryCode;
    
    @Column(name = "day", nullable = false)
    private LocalDate day;
    
    @Column(name = "count", nullable = false)
    private Integer count = 0;
    
    @Version
    @Column(name = "version")
    private Long version;
    
    public DailySubmissionCounter(Long clientId, String categoryCode, LocalDate day) {
        this.clientId = clientId;
        this.categoryCode = categoryCode;
        this.day = day;
        this.count = 0;
    }
}
