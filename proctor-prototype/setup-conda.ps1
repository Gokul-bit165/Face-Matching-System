# AI Proctor - Conda Base Environment Startup Script

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  AI Proctor with Conda Base" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Check if conda is available
Write-Host "Checking Conda installation..." -ForegroundColor Yellow
try {
    $condaVersion = conda --version 2>&1
    Write-Host "✓ $condaVersion" -ForegroundColor Green
} catch {
    Write-Host "✗ Conda not found!" -ForegroundColor Red
    Write-Host "Please install Anaconda or Miniconda, or use Anaconda Prompt" -ForegroundColor Yellow
    Write-Host "Download from: https://www.anaconda.com/download" -ForegroundColor Cyan
    exit 1
}

Write-Host ""
Write-Host "Note: This will install packages in conda base environment" -ForegroundColor Yellow
Write-Host "Press Ctrl+C to cancel, or any key to continue..." -ForegroundColor Gray
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Backend Setup with Conda Base" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Navigate to backend
Set-Location backend

Write-Host "Installing Python dependencies in conda base..." -ForegroundColor Yellow
Write-Host "(First-time setup may take 5-10 minutes)" -ForegroundColor Gray
Write-Host ""

# Try to activate conda base and install
Write-Host "Installing packages with pip..." -ForegroundColor Cyan
pip install -r requirements.txt

if ($LASTEXITCODE -eq 0) {
    Write-Host "✓ Backend dependencies installed successfully!" -ForegroundColor Green
} else {
    Write-Host "⚠ Some packages may have failed. Trying alternative method..." -ForegroundColor Yellow
    Write-Host "Installing with conda first, then pip..." -ForegroundColor Cyan
    conda install -y numpy opencv
    pip install fastapi uvicorn insightface python-multipart onnxruntime
}

Set-Location ..

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Frontend Setup" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Navigate to frontend
Set-Location frontend

Write-Host "Installing Node.js dependencies..." -ForegroundColor Yellow
npm install

if ($LASTEXITCODE -eq 0) {
    Write-Host "✓ Frontend dependencies installed successfully!" -ForegroundColor Green
} else {
    Write-Host "✗ Frontend installation failed" -ForegroundColor Red
    Set-Location ..
    exit 1
}

Set-Location ..

Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host "  Installation Complete!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""
Write-Host "🎉 Setup finished successfully!" -ForegroundColor Cyan
Write-Host ""
Write-Host "To start the application, run:" -ForegroundColor Yellow
Write-Host "  .\start-conda.ps1" -ForegroundColor White
Write-Host ""
Write-Host "Or manually start both servers:" -ForegroundColor Yellow
Write-Host ""
Write-Host "Terminal 1 (Backend):" -ForegroundColor Cyan
Write-Host "  conda activate base" -ForegroundColor White
Write-Host "  cd backend" -ForegroundColor White
Write-Host "  uvicorn main:app --reload" -ForegroundColor White
Write-Host ""
Write-Host "Terminal 2 (Frontend):" -ForegroundColor Cyan
Write-Host "  cd frontend" -ForegroundColor White
Write-Host "  npm start" -ForegroundColor White
Write-Host ""
