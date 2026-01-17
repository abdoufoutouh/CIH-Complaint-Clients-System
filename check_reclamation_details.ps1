# Check reclamation details to see if client has personal email
Write-Host "Checking reclamation 101 details..." -ForegroundColor Green

# Get reclamation details
try {
    $response = Invoke-WebRequest -Uri "http://localhost:8080/api/agents/reclamations/101" -Method GET -UseBasicParsing
    Write-Host "Reclamation details:" -ForegroundColor Yellow
    Write-Host $response.Content -ForegroundColor Gray
} catch {
    Write-Host "Failed to get reclamation details: $($_.Exception.Message)" -ForegroundColor Red
}

# Try to get client details if possible
Write-Host "`nTrying to get client details..." -ForegroundColor Yellow
try {
    # This might not work depending on the API structure
    $response = Invoke-WebRequest -Uri "http://localhost:8080/api/agents/1/reclamations/101" -Method GET -UseBasicParsing
    Write-Host "Client details:" -ForegroundColor Yellow
    Write-Host $response.Content -ForegroundColor Gray
} catch {
    Write-Host "Could not get client details: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "`nCheck the backend console for email sending logs." -ForegroundColor Cyan
