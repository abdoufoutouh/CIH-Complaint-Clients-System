package com.cih.reclamation_system.backend.config;
import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

@Data
@Component
@ConfigurationProperties(prefix = "limits.complaints")
public class ComplaintLimitProperties {
    
    private int perCategoryPerDay = 3;
    private int perClientPerDay = 3;
}
