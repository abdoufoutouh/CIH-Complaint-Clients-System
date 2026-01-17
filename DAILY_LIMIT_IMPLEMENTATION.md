# Daily Complaint Limit Implementation

## Overview
This implementation enforces a business rule that limits clients to a maximum of 3 complaints per day for the same category.

## Components Implemented

### 1. Data Layer
- **DailySubmissionCounter Entity**: Tracks daily submissions per (clientId, categoryCode, date)
- **DailySubmissionCounterRepository**: Repository with methods to find and update counters
- **Database Migration**: V8__create_daily_submission_counter.sql creates the table with proper constraints

### 2. Service Layer
- **ComplaintRateLimitService**: Interface for rate limiting operations
- **ComplaintRateLimitServiceImpl**: Implementation with optimistic locking and Morocco timezone
- **ComplaintLimitProperties**: Configuration properties for the daily limit (default: 3)

### 3. Exception Handling
- **TooManyComplaintsTodayException**: Custom exception with limit and retry information
- **GlobalExceptionHandler**: Handles the exception and returns HTTP 429 with proper JSON response

### 4. Integration
- **ReclamationServiceImpl**: Updated to call rate limiting before saving complaints
- **Configuration**: Added limit configuration to application.properties

## Testing with Postman

### Endpoint
```
POST http://localhost:8080/api/clients/{clientId}/reclamations/submit
Content-Type: application/json
```

### Request Body
```json
{
  "clientId": 1,
  "titre": "Test Complaint",
  "description": "Test Description",
  "categorie": "CarteBancaire"
}
```

### Test Scenario
1. **First 3 submissions**: Should return HTTP 201 (Created)
2. **4th submission**: Should return HTTP 429 (Too Many Requests) with:
   ```json
   {
     "error": "DAILY_LIMIT_REACHED",
     "message": "You have reached the daily limit of 3 complaints for this category",
     "limit": 3,
     "retryAfterSeconds": 12345
   }
   ```

### Headers
- The response will include a `Retry-After` header with seconds until midnight (Morocco time)

## Configuration
The daily limit is configurable in `application.properties`:
```properties
limits.complaints.perCategoryPerDay=3
```

## Features
- ✅ Thread-safe with optimistic locking
- ✅ Morocco timezone (Africa/Casablanca)
- ✅ Per-category limits (different categories don't interfere)
- ✅ Proper HTTP 429 responses with Retry-After header
- ✅ Configurable limits
- ✅ Comprehensive unit and integration tests
- ✅ Database indexes for performance

## Database Schema
```sql
CREATE TABLE daily_submission_counter (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    client_id BIGINT NOT NULL,
    category_code VARCHAR(50) NOT NULL,
    day DATE NOT NULL,
    count INT NOT NULL DEFAULT 0,
    version BIGINT DEFAULT 0,
    UNIQUE KEY uk_client_category_day (client_id, category_code, day),
    INDEX idx_client_category_day (client_id, category_code, day)
);
```

## Testing Instructions
1. Start the application
2. Use Postman to submit 4 complaints for the same client and category
3. Verify the 4th request returns HTTP 429
4. Test with different categories to ensure they don't interfere
5. Test with different clients to ensure isolation
