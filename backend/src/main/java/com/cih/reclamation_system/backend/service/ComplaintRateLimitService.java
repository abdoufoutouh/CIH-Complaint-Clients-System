package com.cih.reclamation_system.backend.service;

public interface ComplaintRateLimitService {
    
    /**
     * Checks if the client can submit a complaint for the given category today
     * and increments the counter if allowed
     * 
     * @param clientId the client ID
     * @param categoryCode the category code
     * @throw TooManyComplaintsTodayException if the daily limit is reached
     */
    void checkAndConsume(Long clientId, String categoryCode);
    
    /**
     * Get the current count of complaints for a client and category today
     * 
     * @param clientId the client ID
     * @param categoryCode the category code
     * @return the current count
     */
    int getCountForToday(Long clientId, String categoryCode);
    
    /**
     * Get the remaining count of complaints allowed for a client and category today
     * 
     * @param clientId the client ID
     * @param categoryCode the category code
     * @return the remaining count
     */
    int getRemainingCount(Long clientId, String categoryCode);
}
