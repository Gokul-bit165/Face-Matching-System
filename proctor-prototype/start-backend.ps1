# Fix OpenMP Error and Start Backend on Port 8001

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Starting Backend on Port 8001" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Set environment variable to fix OpenMP conflict
$env:KMP_DUPLICATE_LIB_OK = "TRUE"
Write-Host "✓ Set KMP_DUPLICATE_LIB_OK=TRUE to fix OpenMP warning" -ForegroundColor Green
Write-Host ""

# Navigate to backend
Set-Location backend

Write-Host "Starting FastAPI server on port 8001..." -ForegroundColor Yellow
Write-Host ""
Write-Host "Backend API: http://localhost:8001" -ForegroundColor Cyan
Write-Host "API Docs: http://localhost:8001/docs" -ForegroundColor Cyan
Write-Host ""
Write-Host "Press Ctrl+C to stop the server" -ForegroundColor Gray
Write-Host ""

# Start uvicorn with python module syntax
python -m uvicorn main:app --reload --port 8001
