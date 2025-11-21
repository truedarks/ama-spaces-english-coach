# Script for automatic Ollama installation on Windows

Write-Host "Installing Ollama..." -ForegroundColor Cyan

# Check if Ollama is already installed
try {
    $version = ollama --version 2>&1
    if ($LASTEXITCODE -eq 0) {
        Write-Host "Ollama is already installed: $version" -ForegroundColor Green
        exit 0
    }
} catch {
    # Ollama is not installed, continue
}

Write-Host "Attempting installation via winget..." -ForegroundColor Yellow

try {
    winget install Ollama.Ollama --accept-package-agreements --accept-source-agreements
    if ($LASTEXITCODE -eq 0) {
        Write-Host "Ollama installed successfully!" -ForegroundColor Green
        Write-Host ""
        Write-Host "Next steps:" -ForegroundColor Cyan
        Write-Host "1. Restart your terminal" -ForegroundColor White
        Write-Host "2. Download a model: ollama pull llama3.2" -ForegroundColor White
        Write-Host "3. Add to .env: LLM_PROVIDER=ollama" -ForegroundColor White
    } else {
        throw "Installation via winget failed"
    }
} catch {
    Write-Host "Automatic installation failed" -ForegroundColor Red
    Write-Host ""
    Write-Host "Please install manually:" -ForegroundColor Yellow
    Write-Host "1. Go to https://ollama.com/download" -ForegroundColor White
    Write-Host "2. Download and install Ollama for Windows" -ForegroundColor White
    Write-Host "3. After installation, run: ollama pull llama3.2" -ForegroundColor White
}
