package com.cih.reclamation_system.backend.service;

import com.cih.reclamation_system.backend.config.ComplaintLimitProperties;
import com.cih.reclamation_system.backend.exception.TooManyComplaintsTodayException;
import com.cih.reclamation_system.backend.models.DailySubmissionCounter;
import com.cih.reclamation_system.backend.repository.DailySubmissionCounterRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ComplaintRateLimitServiceTest {

    @Mock
    private DailySubmissionCounterRepository counterRepository;

    @Mock
    private ComplaintLimitProperties limitProperties;

    private ComplaintRateLimitServiceImpl rateLimitService;

    @BeforeEach
    void setUp() {
        rateLimitService = new ComplaintRateLimitServiceImpl(counterRepository, limitProperties);
    }

    @Test
    void checkAndConsume_FirstSubmission_ShouldSucceed() {
        // Arrange
        Long clientId = 1L;
        String categoryCode = "CarteBancaire";
        when(limitProperties.getPerCategoryPerDay()).thenReturn(3);
        when(counterRepository.findByClientIdAndCategoryCodeAndDay(any(), any(), any()))
                .thenReturn(Optional.empty());
        when(counterRepository.save(any())).thenAnswer(invocation -> invocation.getArgument(0));

        // Act & Assert
        assertDoesNotThrow(() -> rateLimitService.checkAndConsume(clientId, categoryCode));
        
        verify(counterRepository).save(any(DailySubmissionCounter.class));
    }

    @Test
    void checkAndConsume_ThirdSubmission_ShouldSucceed() {
        // Arrange
        Long clientId = 1L;
        String categoryCode = "CarteBancaire";
        when(limitProperties.getPerCategoryPerDay()).thenReturn(3);
        
        DailySubmissionCounter existingCounter = new DailySubmissionCounter(clientId, categoryCode, LocalDate.now());
        existingCounter.setCount(2);
        
        when(counterRepository.findByClientIdAndCategoryCodeAndDay(any(), any(), any()))
                .thenReturn(Optional.of(existingCounter));
        when(counterRepository.save(any())).thenAnswer(invocation -> invocation.getArgument(0));

        // Act & Assert
        assertDoesNotThrow(() -> rateLimitService.checkAndConsume(clientId, categoryCode));
        
        verify(counterRepository).save(any(DailySubmissionCounter.class));
        assertEquals(3, existingCounter.getCount());
    }

    @Test
    void checkAndConsume_FourthSubmission_ShouldThrowException() {
        // Arrange
        Long clientId = 1L;
        String categoryCode = "CarteBancaire";
        when(limitProperties.getPerCategoryPerDay()).thenReturn(3);
        
        DailySubmissionCounter existingCounter = new DailySubmissionCounter(clientId, categoryCode, LocalDate.now());
        existingCounter.setCount(3);
        
        when(counterRepository.findByClientIdAndCategoryCodeAndDay(any(), any(), any()))
                .thenReturn(Optional.of(existingCounter));

        // Act & Assert
        TooManyComplaintsTodayException exception = assertThrows(
                TooManyComplaintsTodayException.class,
                () -> rateLimitService.checkAndConsume(clientId, categoryCode)
        );
        
        assertEquals(3, exception.getLimit());
        assertTrue(exception.getRetryAfterSeconds() > 0);
        verify(counterRepository, never()).save(any());
    }

    @Test
    void checkAndConsume_DifferentCategories_ShouldNotInterfere() {
        // Arrange
        Long clientId = 1L;
        String category1 = "CarteBancaire";
        String category2 = "Service_Client_Agence";
        when(limitProperties.getPerCategoryPerDay()).thenReturn(3);
        when(counterRepository.findByClientIdAndCategoryCodeAndDay(any(), any(), any()))
                .thenReturn(Optional.empty());
        when(counterRepository.save(any())).thenAnswer(invocation -> invocation.getArgument(0));

        // Act & Assert - Should succeed for both categories
        assertDoesNotThrow(() -> rateLimitService.checkAndConsume(clientId, category1));
        assertDoesNotThrow(() -> rateLimitService.checkAndConsume(clientId, category2));
        
        verify(counterRepository, times(2)).save(any(DailySubmissionCounter.class));
    }
}
