# Start Both Backend and Frontend with Conda Base Environment

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Starting AI Proctor (Conda Base)" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

$backendPath = Join-Path $PSScriptRoot "backend"
$frontendPath = Join-Path $PSScriptRoot "frontend"

# Check conda
try {
    conda --version | Out-Null
} catch {
    Write-Host "✗ Conda not found! Please install Anaconda/Miniconda" -ForegroundColor Red
    Write-Host "Or use Anaconda Prompt instead of regular PowerShell" -ForegroundColor Yellow
    exit 1
}

Write-Host "Starting Backend with conda base environment..." -ForegroundColor Yellow
Write-Host ""

# Start Backend Server with conda activation
$backendScript = @"
conda activate base
cd '$backendPath'
Write-Host '========================================' -ForegroundColor Green
Write-Host '  Backend Server Starting...' -ForegroundColor Green
Write-Host '========================================' -ForegroundColor Green
Write-Host ''
Write-Host 'Using conda base environment' -ForegroundColor Cyan
Write-Host 'Backend API: http://localhost:8000' -ForegroundColor Cyan
Write-Host 'API Docs: http://localhost:8000/docs' -ForegroundColor Cyan
Write-Host ''
Write-Host 'Press Ctrl+C to stop the server' -ForegroundColor Gray
Write-Host ''
uvicorn main:app --reload
"@

Start-Process powershell -ArgumentList "-NoExit", "-Command", $backendScript

Write-Host "✓ Backend terminal opened" -ForegroundColor Green
Start-Sleep -Seconds 3

Write-Host "Starting Frontend server..." -ForegroundColor Yellow
Write-Host ""

# Start Frontend Server
$frontendScript = @"
cd '$frontendPath'
Write-Host '========================================' -ForegroundColor Green
Write-Host '  Frontend Server Starting...' -ForegroundColor Green
Write-Host '========================================' -ForegroundColor Green
Write-Host ''
Write-Host 'Frontend App: http://localhost:3000' -ForegroundColor Cyan
Write-Host ''
Write-Host 'Press Ctrl+C to stop the server' -ForegroundColor Gray
Write-Host ''
npm start
"@

Start-Process powershell -ArgumentList "-NoExit", "-Command", $frontendScript

Write-Host "✓ Frontend terminal opened" -ForegroundColor Green

Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host "  Both Servers Starting!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""
Write-Host "📍 Access Points:" -ForegroundColor Cyan
Write-Host "  • Frontend: http://localhost:3000" -ForegroundColor White
Write-Host "  • Backend:  http://localhost:8000" -ForegroundColor White
Write-Host "  • API Docs: http://localhost:8000/docs" -ForegroundColor White
Write-Host ""
Write-Host "💡 Two PowerShell windows opened:" -ForegroundColor Yellow
Write-Host "  1. Backend (with conda base)" -ForegroundColor White
Write-Host "  2. Frontend" -ForegroundColor White
Write-Host ""
Write-Host "⏳ Wait 10-15 seconds for servers to start..." -ForegroundColor Gray
Write-Host "   Browser will open automatically at http://localhost:3000" -ForegroundColor Gray
Write-Host ""
Write-Host "🛑 To stop: Close both PowerShell windows or press Ctrl+C in each" -ForegroundColor Gray
Write-Host ""
