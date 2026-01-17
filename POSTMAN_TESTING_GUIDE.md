# Postman Testing Guide - Daily Complaint Limit

## Prerequisites
1. Start the Spring Boot application: `./mvnw spring-boot:run`
2. Ensure MySQL database is running with the `cih_app` database
3. The application will run on `http://localhost:8080`

## Test Data Available
The database contains test clients with these IDs:
- Client 1: `client@cih.com` (password: `password123`)
- Client 2: `client2@cih.com` (password: `password123`)
- Client 3: `client3@cih.com` (password: `password123`)

## Test Scenarios

### 1. Basic Rate Limit Test

**Endpoint:** `POST http://localhost:8080/api/clients/1/reclamations/submit`

**Headers:**
```
Content-Type: application/json
```

**Request Body (1st submission):**
```json
{
  "clientId": 1,
  "titre": "Test Complaint 1",
  "description": "This is the first test complaint",
  "categorie": "CarteBancaire"
}
```

**Expected Response (1st submission):**
```json
{
  "id": 1,
  "titre": "Test Complaint 1",
  "description": "This is the first test complaint",
  "categorie": "CarteBancaire",
  "etat": "EN_ATTENTE",
  "priorite": "HAUTE",
  "clientId": 1
}
```

**Request Body (2nd submission):**
```json
{
  "clientId": 1,
  "titre": "Test Complaint 2",
  "description": "This is the second test complaint",
  "categorie": "CarteBancaire"
}
```

**Request Body (3rd submission):**
```json
{
  "clientId": 1,
  "titre": "Test Complaint 3",
  "description": "This is the third test complaint",
  "categorie": "CarteBancaire"
}
```

**Request Body (4th submission - SHOULD FAIL):**
```json
{
  "clientId": 1,
  "titre": "Test Complaint 4",
  "description": "This should be rejected",
  "categorie": "CarteBancaire"
}
```

**Expected Response (4th submission):**
```json
{
  "error": "DAILY_LIMIT_REACHED",
  "message": "You have reached the daily limit of 3 complaints for this category",
  "limit": 3,
  "retryAfterSeconds": 12345
}
```

**HTTP Status:** `429 Too Many Requests`
**Headers:** `Retry-After: 12345`

### 2. Different Categories Test

**Test that different categories don't interfere with each other:**

**Request 1 (CarteBancaire):**
```json
{
  "clientId": 1,
  "titre": "Card Issue",
  "description": "Card not working",
  "categorie": "CarteBancaire"
}
```

**Request 2 (Service_Client_Agence):**
```json
{
  "clientId": 1,
  "titre": "Service Issue",
  "description": "Poor service at branch",
  "categorie": "Service_Client_Agence"
}
```

**Both should succeed (HTTP 201) because they're different categories.**

### 3. Different Clients Test

**Test that different clients don't interfere with each other:**

**Client 1 (3 submissions):**
```json
{
  "clientId": 1,
  "titre": "Client 1 Complaint",
  "description": "Test complaint",
  "categorie": "CarteBancaire"
}
```

**Client 2 (3 submissions):**
```json
{
  "clientId": 2,
  "titre": "Client 2 Complaint",
  "description": "Test complaint",
  "categorie": "CarteBancaire"
}
```

**Both clients should be able to submit 3 complaints each.**

### 4. Rate Limit Status Check

**Endpoint:** `GET http://localhost:8080/api/test/rate-limit-status/1?category=CarteBancaire`

**Expected Response:**
```json
{
  "clientId": 1,
  "category": "CarteBancaire",
  "used": 2,
  "remaining": 1,
  "limit": 3
}
```

## Available Categories

Use any of these category values:
- `CarteBancaire`
- `Service_Client_Agence`
- `ProblèmedeVirement`
- `ErreursurCompte`
- `ProblémeApplicationMobile`
- `Réclamation_Frais_Bancaires`
- `Crédit_Prêt_Personnel`
- `ChèqueetCarnetdeChèques`
- `RetraitDABnonabouti`
- `Opposition_ou_Contestation`
- `FraudeouSuspiciondActivitéFrauduleuse`
- `OuverturedeCompte`
- `FermeturedeCompte`
- `DocumentManquant`
- `Moneycall`
- `KHDEM`

## Postman Collection

You can create a Postman collection with these requests:

1. **Submit Complaint 1** - POST to `/api/clients/1/reclamations/submit`
2. **Submit Complaint 2** - POST to `/api/clients/1/reclamations/submit`
3. **Submit Complaint 3** - POST to `/api/clients/1/reclamations/submit`
4. **Submit Complaint 4 (Should Fail)** - POST to `/api/clients/1/reclamations/submit`
5. **Check Rate Limit Status** - GET to `/api/test/rate-limit-status/1?category=CarteBancaire`

## Expected Behavior Summary

✅ **First 3 submissions**: HTTP 201 (Created)
❌ **4th submission**: HTTP 429 (Too Many Requests)
✅ **Different categories**: Don't interfere with each other
✅ **Different clients**: Don't interfere with each other
✅ **Retry-After header**: Included in 429 responses
✅ **Morocco timezone**: Used for daily reset

## Troubleshooting

If you get compilation errors:
1. Make sure all files are properly created
2. Check that the database migration V8 has been applied
3. Verify that the application.properties contains the rate limit configuration
4. Ensure all dependencies are properly imported

## Configuration

The daily limit is configurable in `application.properties`:
```properties
limits.complaints.perCategoryPerDay=3
```

You can change this value and restart the application to test different limits.
