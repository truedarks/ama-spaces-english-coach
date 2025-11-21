#!/bin/bash
# One-Command Installation Script for Linux/Mac
# Installs Node.js, npm dependencies, Ollama, and sets up the project

set -e

echo "========================================"
echo "AMA & Spaces English Coach - Installer"
echo "========================================"
echo ""

# Check if Node.js is installed
echo "[1/6] Checking Node.js..."
if ! command -v node &> /dev/null; then
    echo "Node.js not found. Please install Node.js 20+ first:"
    echo "  macOS: brew install node"
    echo "  Linux: https://nodejs.org/"
    exit 1
else
    echo "✓ Node.js found: $(node --version)"
fi

# Check if npm is installed
echo "[2/6] Checking npm..."
if ! command -v npm &> /dev/null; then
    echo "npm not found. This should not happen if Node.js is installed."
    exit 1
else
    echo "✓ npm found: $(npm --version)"
fi

# Install npm dependencies
echo "[3/6] Installing npm dependencies..."
npm install
echo "✓ npm dependencies installed"

# Setup database
echo "[4/6] Setting up database..."
npm run db:push
echo "✓ Database setup complete"

# Seed database
echo "[5/6] Seeding database..."
npm run db:seed || echo "Warning: Database seeding failed (this is OK if already seeded)"
echo "✓ Database seeded"

# Check/Install Ollama
echo "[6/6] Setting up Ollama (LLM)..."
if ! command -v ollama &> /dev/null; then
    echo "Ollama not found. Installing..."
    curl -fsSL https://ollama.ai/install.sh | sh
    if [ $? -ne 0 ]; then
        echo "Failed to install Ollama. Please install manually from https://ollama.ai"
        exit 1
    else
        echo "✓ Ollama installed"
        echo "Please restart your terminal and run this script again, or run:"
        echo "  ollama serve"
        echo "  ollama pull llama3.2"
        exit 0
    fi
else
    echo "✓ Ollama found"
    
    # Check if Ollama server is running
    if ! curl -s http://127.0.0.1:11434/api/tags > /dev/null 2>&1; then
        echo "Starting Ollama server..."
        ollama serve > /dev/null 2>&1 &
        sleep 3
    fi
    
    # Check if model is downloaded
    echo "Checking for llama3.2 model..."
    if ! ollama list | grep -q "llama3.2"; then
        echo "Downloading llama3.2 model (this may take a few minutes)..."
        ollama pull llama3.2
        if [ $? -ne 0 ]; then
            echo "Warning: Failed to download model. You can download it later with: ollama pull llama3.2"
        else
            echo "✓ Model downloaded"
        fi
    else
        echo "✓ Model already downloaded"
    fi
fi

# Create .env file if it doesn't exist
if [ ! -f .env ]; then
    echo "Creating .env file..."
    cat > .env << EOF
# Database
DATABASE_URL="file:./dev.db"

# LLM Configuration (Ollama)
LLM_PROVIDER=ollama
LLM_BASE_URL=http://127.0.0.1:11434
LLM_MODEL=llama3.2
LLM_API_KEY=ollama
EOF
    echo "✓ .env file created"
fi

echo ""
echo "========================================"
echo "Installation Complete!"
echo "========================================"
echo ""
echo "To start the application, run:"
echo "  npm run dev"
echo ""
echo "Then open http://localhost:3000 in your browser"
echo ""
echo "Make sure Ollama is running:"
echo "  ollama serve"
echo ""

