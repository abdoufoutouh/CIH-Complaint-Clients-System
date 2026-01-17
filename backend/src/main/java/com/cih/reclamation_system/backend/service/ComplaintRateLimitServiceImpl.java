package com.cih.reclamation_system.backend.service;
import com.cih.reclamation_system.backend.config.ComplaintLimitProperties;
import com.cih.reclamation_system.backend.exception.TooManyComplaintsTodayException;
import com.cih.reclamation_system.backend.models.DailySubmissionCounter;
import com.cih.reclamation_system.backend.repository.DailySubmissionCounterRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.ZoneId;
import java.time.ZonedDateTime;

@Service
@RequiredArgsConstructor
@Slf4j
public class ComplaintRateLimitServiceImpl implements ComplaintRateLimitService {
    
    private final DailySubmissionCounterRepository counterRepository;
    private final ComplaintLimitProperties limitProperties;
    
    private static final ZoneId MOROCCO_ZONE = ZoneId.of("Africa/Casablanca");
    
    @Override
    @Transactional
    public void checkAndConsume(Long clientId, String categoryCode) {
        log.info("=== RATE LIMIT CHECK START ===");
        log.info("Checking rate limit for clientId={}, categoryCode={}", clientId, categoryCode);
        
        LocalDate today = getTodayInMorocco();
        log.info("Today in Morocco: {}", today);
        
        // Try to find existing counter
        DailySubmissionCounter counter = counterRepository
                .findByClientIdAndCategoryCodeAndDay(clientId, categoryCode, today)
                .orElse(new DailySubmissionCounter(clientId, categoryCode, today));
        
        log.info("Current counter: clientId={}, categoryCode={}, day={}, count={}", 
                counter.getClientId(), counter.getCategoryCode(), counter.getDay(), counter.getCount());
        
        int limit = limitProperties.getPerCategoryPerDay();
        log.info("Daily limit: {}", limit);
        
        // Check if limit reached
        if (counter.getCount() >= limit) {
            long retryAfterSeconds = calculateRetryAfterSeconds();
            log.warn("Rate limit exceeded for clientId={}, categoryCode={}, count={}, limit={}", 
                    clientId, categoryCode, counter.getCount(), limit);
            throw new TooManyComplaintsTodayException(
                    "You have reached the daily limit of " + limit + " complaints for this category",
                    limit,
                    retryAfterSeconds
            );
        }
        
        // Increment counter
        counter.setCount(counter.getCount() + 1);
        log.info("Incrementing counter to: {}", counter.getCount());
        
        try {
            counterRepository.save(counter);
            log.info("Successfully saved counter: clientId={}, categoryCode={}, day={}, newCount={}",
                    clientId, categoryCode, today, counter.getCount());
        } catch (Exception e) {
            log.error("Failed to save counter for clientId={}, categoryCode={}, day={}", 
                    clientId, categoryCode, today, e);
            throw new RuntimeException("Failed to update submission counter", e);
        }
        
        log.info("=== RATE LIMIT CHECK END ===");
    }
    
    private LocalDate getTodayInMorocco() {
        return ZonedDateTime.now(MOROCCO_ZONE).toLocalDate();
    }
    
    private long calculateRetryAfterSeconds() {
        ZonedDateTime now = ZonedDateTime.now(MOROCCO_ZONE);
        ZonedDateTime midnight = now.toLocalDate().plusDays(1).atStartOfDay(MOROCCO_ZONE);
        return java.time.Duration.between(now, midnight).getSeconds();
    }
    
    @Override
    public int getCountForToday(Long clientId, String categoryCode) {
        LocalDate today = getTodayInMorocco();
        
        return counterRepository
                .findByClientIdAndCategoryCodeAndDay(clientId, categoryCode, today)
                .map(DailySubmissionCounter::getCount)
                .orElse(0);
    }
    
    @Override
    public int getRemainingCount(Long clientId, String categoryCode) {
        int used = getCountForToday(clientId, categoryCode);
        int limit = limitProperties.getPerCategoryPerDay();
        return Math.max(0, limit - used);
    }
}
