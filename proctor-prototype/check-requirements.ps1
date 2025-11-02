# System Requirements Checker

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  System Requirements Check" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

$allGood = $true

# Check Python
Write-Host "Checking Python..." -ForegroundColor Yellow
try {
    $pythonVersion = python --version 2>&1
    if ($pythonVersion -match "Python (\d+)\.(\d+)") {
        $major = [int]$Matches[1]
        $minor = [int]$Matches[2]
        if ($major -ge 3 -and $minor -ge 8) {
            Write-Host "✓ $pythonVersion (OK)" -ForegroundColor Green
        } else {
            Write-Host "✗ $pythonVersion (Need Python 3.8+)" -ForegroundColor Red
            $allGood = $false
        }
    }
} catch {
    Write-Host "✗ Python not found" -ForegroundColor Red
    Write-Host "  Download from: https://www.python.org/downloads/" -ForegroundColor Yellow
    $allGood = $false
}

# Check pip
Write-Host "Checking pip..." -ForegroundColor Yellow
try {
    $pipVersion = pip --version 2>&1
    Write-Host "✓ pip installed" -ForegroundColor Green
} catch {
    Write-Host "✗ pip not found" -ForegroundColor Red
    $allGood = $false
}

# Check Node.js
Write-Host "Checking Node.js..." -ForegroundColor Yellow
try {
    $nodeVersion = node --version 2>&1
    if ($nodeVersion -match "v(\d+)") {
        $major = [int]$Matches[1]
        if ($major -ge 14) {
            Write-Host "✓ Node.js $nodeVersion (OK)" -ForegroundColor Green
        } else {
            Write-Host "✗ Node.js $nodeVersion (Need v14+)" -ForegroundColor Red
            $allGood = $false
        }
    }
} catch {
    Write-Host "✗ Node.js not found" -ForegroundColor Red
    Write-Host "  Download from: https://nodejs.org/" -ForegroundColor Yellow
    $allGood = $false
}

# Check npm
Write-Host "Checking npm..." -ForegroundColor Yellow
try {
    $npmVersion = npm --version 2>&1
    Write-Host "✓ npm $npmVersion" -ForegroundColor Green
} catch {
    Write-Host "✗ npm not found" -ForegroundColor Red
    $allGood = $false
}

# Check Git (optional)
Write-Host "Checking Git (optional)..." -ForegroundColor Yellow
try {
    $gitVersion = git --version 2>&1
    Write-Host "✓ $gitVersion" -ForegroundColor Green
} catch {
    Write-Host "⚠ Git not found (optional)" -ForegroundColor Gray
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan

if ($allGood) {
    Write-Host "  All Requirements Met! ✓" -ForegroundColor Green
    Write-Host "========================================" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "You can now run:" -ForegroundColor Yellow
    Write-Host "  .\setup.ps1   - To install dependencies" -ForegroundColor White
    Write-Host "  .\start.ps1   - To start both servers" -ForegroundColor White
} else {
    Write-Host "  Some Requirements Missing ✗" -ForegroundColor Red
    Write-Host "========================================" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "Please install missing requirements and run this check again" -ForegroundColor Yellow
}

Write-Host ""
