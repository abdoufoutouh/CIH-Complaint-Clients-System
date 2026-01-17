package com.cih.reclamation_system.backend.repository;

import com.cih.reclamation_system.backend.models.DailySubmissionCounter;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.Optional;

@Repository
public interface DailySubmissionCounterRepository extends JpaRepository<DailySubmissionCounter, Long> {
    
    @Query("SELECT d FROM DailySubmissionCounter d WHERE d.clientId = :clientId AND d.categoryCode = :categoryCode AND d.day = :day")
    Optional<DailySubmissionCounter> findByClientIdAndCategoryCodeAndDay(
            @Param("clientId") Long clientId,
            @Param("categoryCode") String categoryCode,
            @Param("day") LocalDate day
    );
    
    @Query("SELECT COUNT(d) FROM DailySubmissionCounter d WHERE d.clientId = :clientId AND d.categoryCode = :categoryCode AND d.day = :day")
    int countByClientIdAndCategoryCodeAndDay(
            @Param("clientId") Long clientId,
            @Param("categoryCode") String categoryCode,
            @Param("day") LocalDate day
    );
}
