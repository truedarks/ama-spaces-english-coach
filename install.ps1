# One-Command Installation Script for Windows
# Installs Node.js, npm dependencies, Ollama, and sets up the project

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "AMA & Spaces English Coach - Installer" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Check if Node.js is installed
Write-Host "[1/6] Checking Node.js..." -ForegroundColor Yellow
$nodeVersion = node --version 2>$null
if ($LASTEXITCODE -ne 0) {
    Write-Host "Node.js not found. Installing Node.js..." -ForegroundColor Red
    Write-Host "Please install Node.js 20+ from https://nodejs.org/" -ForegroundColor Yellow
    Write-Host "Or run: winget install OpenJS.NodeJS.LTS" -ForegroundColor Yellow
    exit 1
} else {
    Write-Host "✓ Node.js found: $nodeVersion" -ForegroundColor Green
}

# Check if npm is installed
Write-Host "[2/6] Checking npm..." -ForegroundColor Yellow
$npmVersion = npm --version 2>$null
if ($LASTEXITCODE -ne 0) {
    Write-Host "npm not found. This should not happen if Node.js is installed." -ForegroundColor Red
    exit 1
} else {
    Write-Host "✓ npm found: $npmVersion" -ForegroundColor Green
}

# Install npm dependencies
Write-Host "[3/6] Installing npm dependencies..." -ForegroundColor Yellow
npm install
if ($LASTEXITCODE -ne 0) {
    Write-Host "Failed to install npm dependencies" -ForegroundColor Red
    exit 1
}
Write-Host "✓ npm dependencies installed" -ForegroundColor Green

# Setup database
Write-Host "[4/6] Setting up database..." -ForegroundColor Yellow
npm run db:push
if ($LASTEXITCODE -ne 0) {
    Write-Host "Failed to setup database" -ForegroundColor Red
    exit 1
}
Write-Host "✓ Database setup complete" -ForegroundColor Green

# Seed database
Write-Host "[5/6] Seeding database..." -ForegroundColor Yellow
npm run db:seed
if ($LASTEXITCODE -ne 0) {
    Write-Host "Warning: Database seeding failed (this is OK if already seeded)" -ForegroundColor Yellow
} else {
    Write-Host "✓ Database seeded" -ForegroundColor Green
}

# Check/Install Ollama
Write-Host "[6/6] Setting up Ollama (LLM)..." -ForegroundColor Yellow

# Try to find Ollama in common locations
$ollamaPath = $null
$possiblePaths = @(
    "$env:LOCALAPPDATA\Programs\Ollama\ollama.exe",
    "$env:ProgramFiles\Ollama\ollama.exe",
    "ollama"
)

foreach ($path in $possiblePaths) {
    if ($path -eq "ollama") {
        $ollamaCheck = Get-Command ollama -ErrorAction SilentlyContinue
        if ($ollamaCheck) {
            $ollamaPath = "ollama"
            break
        }
    } else {
        if (Test-Path $path) {
            $ollamaPath = $path
            break
        }
    }
}

if (-not $ollamaPath) {
    Write-Host "Ollama not found. Installing..." -ForegroundColor Yellow
    winget install Ollama.Ollama --accept-package-agreements --accept-source-agreements
    if ($LASTEXITCODE -ne 0) {
        Write-Host "Failed to install Ollama via winget. Please install manually from https://ollama.ai" -ForegroundColor Red
        Write-Host "Or run: winget install Ollama.Ollama" -ForegroundColor Yellow
        Write-Host "After installation, restart terminal and run: ollama serve" -ForegroundColor Yellow
    } else {
        Write-Host "✓ Ollama installed" -ForegroundColor Green
        Write-Host "Please restart your terminal and run:" -ForegroundColor Yellow
        Write-Host "  ollama serve" -ForegroundColor Cyan
        Write-Host "  ollama pull llama3.2" -ForegroundColor Cyan
        Write-Host ""
        Write-Host "Or run this script again after restarting terminal." -ForegroundColor Yellow
    }
} else {
    Write-Host "✓ Ollama found" -ForegroundColor Green
    
    # Use full path if needed
    $ollamaCmd = if ($ollamaPath -ne "ollama") { $ollamaPath } else { "ollama" }
    
    # Check if Ollama server is running
    try {
        $ollamaRunning = Invoke-WebRequest -Uri "http://127.0.0.1:11434/api/tags" -UseBasicParsing -TimeoutSec 2 -ErrorAction Stop
        Write-Host "✓ Ollama server is running" -ForegroundColor Green
    } catch {
        Write-Host "Starting Ollama server..." -ForegroundColor Yellow
        if ($ollamaPath -ne "ollama") {
            Start-Process -FilePath $ollamaPath -ArgumentList "serve" -WindowStyle Hidden
        } else {
            Start-Process -FilePath "ollama" -ArgumentList "serve" -WindowStyle Hidden
        }
        Start-Sleep -Seconds 5
        
        # Verify it started
        try {
            Invoke-WebRequest -Uri "http://127.0.0.1:11434/api/tags" -UseBasicParsing -TimeoutSec 2 -ErrorAction Stop | Out-Null
            Write-Host "✓ Ollama server started" -ForegroundColor Green
        } catch {
            Write-Host "Warning: Ollama server may not have started. Run manually: ollama serve" -ForegroundColor Yellow
        }
    }
    
    # Check if model is downloaded
    Write-Host "Checking for llama3.2 model..." -ForegroundColor Yellow
    try {
        $models = & $ollamaCmd list 2>&1
        if ($models -notmatch "llama3.2") {
            Write-Host "Downloading llama3.2 model (this may take a few minutes, ~2GB)..." -ForegroundColor Yellow
            & $ollamaCmd pull llama3.2
            if ($LASTEXITCODE -ne 0) {
                Write-Host "Warning: Failed to download model. You can download it later with: ollama pull llama3.2" -ForegroundColor Yellow
            } else {
                Write-Host "✓ Model downloaded" -ForegroundColor Green
            }
        } else {
            Write-Host "✓ Model already downloaded" -ForegroundColor Green
        }
    } catch {
        Write-Host "Warning: Could not check/download model. Make sure Ollama server is running." -ForegroundColor Yellow
        Write-Host "Run manually: ollama pull llama3.2" -ForegroundColor Yellow
    }
}

# Create .env file if it doesn't exist
if (-not (Test-Path .env)) {
    Write-Host "Creating .env file..." -ForegroundColor Yellow
    @"
# Database
DATABASE_URL="file:./dev.db"

# LLM Configuration (Ollama)
LLM_PROVIDER=ollama
LLM_BASE_URL=http://127.0.0.1:11434
LLM_MODEL=llama3.2
LLM_API_KEY=ollama
"@ | Out-File -FilePath .env -Encoding UTF8
    Write-Host "✓ .env file created" -ForegroundColor Green
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Installation Complete!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "To start the application, run:" -ForegroundColor Yellow
Write-Host "  npm run dev" -ForegroundColor Cyan
Write-Host ""
Write-Host "Then open http://localhost:3000 in your browser" -ForegroundColor Yellow
Write-Host ""
Write-Host "Make sure Ollama is running:" -ForegroundColor Yellow
Write-Host "  ollama serve" -ForegroundColor Cyan
Write-Host ""

