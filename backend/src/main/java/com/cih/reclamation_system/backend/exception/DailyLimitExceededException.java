package com.cih.reclamation_system.backend.exception;

import java.time.Instant;

public class DailyLimitExceededException extends RuntimeException {
    private final int limit;
    private final Instant resetAt;

    public DailyLimitExceededException(String message, int limit, Instant resetAt) {
        super(message);
        this.limit = limit;
        this.resetAt = resetAt;
    }

    public int getLimit() {
        return limit;
    }

    public Instant getResetAt() {
        return resetAt;
    }
}


