# Quick start script for Ollama after installation

Write-Host "Ollama Quick Start" -ForegroundColor Cyan
Write-Host ""

# Check common installation paths
$ollamaPaths = @(
    "$env:LOCALAPPDATA\Programs\Ollama\ollama.exe",
    "$env:ProgramFiles\Ollama\ollama.exe",
    "$env:ProgramFiles(x86)\Ollama\ollama.exe"
)

$ollamaPath = $null
foreach ($path in $ollamaPaths) {
    if (Test-Path $path) {
        $ollamaPath = $path
        Write-Host "Found Ollama at: $path" -ForegroundColor Green
        break
    }
}

if (-not $ollamaPath) {
    Write-Host "Ollama executable not found in common locations." -ForegroundColor Yellow
    Write-Host "Please restart your terminal/PowerShell window." -ForegroundColor Yellow
    Write-Host "Or add Ollama to PATH manually." -ForegroundColor Yellow
    exit 1
}

# Try to use full path
Write-Host ""
Write-Host "Using Ollama from: $ollamaPath" -ForegroundColor Cyan
Write-Host ""

# Check if server is running
Write-Host "Checking if Ollama server is running..." -ForegroundColor Cyan
try {
    $response = Invoke-WebRequest -Uri "http://localhost:11434/api/tags" -Method GET -TimeoutSec 2 -ErrorAction Stop
    Write-Host "Ollama server is running!" -ForegroundColor Green
} catch {
    Write-Host "Starting Ollama server..." -ForegroundColor Yellow
    Start-Process $ollamaPath -ArgumentList "serve" -WindowStyle Hidden
    Start-Sleep -Seconds 3
    Write-Host "Server should be starting..." -ForegroundColor Green
}

# Check if llama3.2 is installed
Write-Host ""
Write-Host "Checking for llama3.2 model..." -ForegroundColor Cyan
try {
    $models = (Invoke-RestMethod -Uri "http://localhost:11434/api/tags" -TimeoutSec 5).models
    $hasModel = $models | Where-Object { $_.name -like "*llama3.2*" }
    
    if ($hasModel) {
        Write-Host "llama3.2 model is already installed!" -ForegroundColor Green
    } else {
        Write-Host "llama3.2 model not found. Downloading..." -ForegroundColor Yellow
        Write-Host "This may take several minutes (~2GB download)..." -ForegroundColor Yellow
        & $ollamaPath pull llama3.2
        if ($LASTEXITCODE -eq 0) {
            Write-Host "Model downloaded successfully!" -ForegroundColor Green
        } else {
            Write-Host "Failed to download model. Please run manually: ollama pull llama3.2" -ForegroundColor Red
        }
    }
} catch {
    Write-Host "Could not check models. Make sure Ollama server is running." -ForegroundColor Yellow
    Write-Host "Try restarting your terminal and running: ollama serve" -ForegroundColor White
}

Write-Host ""
Write-Host "Setup complete! Add to your .env file:" -ForegroundColor Cyan
Write-Host "LLM_PROVIDER=ollama" -ForegroundColor White
Write-Host "LLM_MODEL=llama3.2" -ForegroundColor White
Write-Host ""
Write-Host "Then restart your dev server: npm run dev" -ForegroundColor Cyan

