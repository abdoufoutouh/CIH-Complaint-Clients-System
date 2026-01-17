package com.cih.reclamation_system.backend.exception;

public class TooManyComplaintsTodayException extends RuntimeException {
    
    private final int limit;
    private final long retryAfterSeconds;
    
    public TooManyComplaintsTodayException(String message, int limit, long retryAfterSeconds) {
        super(message);
        this.limit = limit;
        this.retryAfterSeconds = retryAfterSeconds;
    }
    
    public int getLimit() {
        return limit;
    }
    
    public long getRetryAfterSeconds() {
        return retryAfterSeconds;
    }
}
