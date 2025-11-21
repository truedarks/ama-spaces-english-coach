# Script to check Ollama installation on Windows

Write-Host "Checking Ollama installation..." -ForegroundColor Cyan

# Check if Ollama is installed
try {
    $version = ollama --version 2>&1
    if ($LASTEXITCODE -eq 0) {
        Write-Host "Ollama is installed: $version" -ForegroundColor Green
    } else {
        throw "Ollama not found"
    }
} catch {
    Write-Host "Ollama is not installed" -ForegroundColor Red
    Write-Host ""
    Write-Host "Installation:" -ForegroundColor Yellow
    Write-Host "1. Download from https://ollama.com/download" -ForegroundColor White
    Write-Host "2. Or use: winget install Ollama.Ollama" -ForegroundColor White
    exit 1
}

# Check if server is running
Write-Host ""
Write-Host "Checking Ollama server..." -ForegroundColor Cyan
try {
    $response = Invoke-WebRequest -Uri "http://localhost:11434/api/tags" -Method GET -TimeoutSec 2 -ErrorAction Stop
    Write-Host "Ollama server is running" -ForegroundColor Green
} catch {
    Write-Host "Ollama server is not running" -ForegroundColor Red
    Write-Host "Start it with: ollama serve" -ForegroundColor Yellow
    exit 1
}

# Check available models
Write-Host ""
Write-Host "Available models:" -ForegroundColor Cyan
try {
    $models = (Invoke-RestMethod -Uri "http://localhost:11434/api/tags").models
    if ($models.Count -eq 0) {
        Write-Host "No models downloaded" -ForegroundColor Yellow
        Write-Host "Download a model: ollama pull llama3.2" -ForegroundColor White
    } else {
        foreach ($model in $models) {
            Write-Host "  $($model.name)" -ForegroundColor Green
        }
    }
} catch {
    Write-Host "Could not get list of models" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "To use in the project, add to .env:" -ForegroundColor Cyan
Write-Host "LLM_PROVIDER=ollama" -ForegroundColor White
Write-Host "LLM_MODEL=llama3.2" -ForegroundColor White
