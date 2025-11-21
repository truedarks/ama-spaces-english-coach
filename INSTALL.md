# 📦 Complete Installation Guide

This guide provides multiple ways to install and run the AMA & Spaces English Coach application.

## 🎯 Option 1: One-Command Installation (Recommended)

### Windows (PowerShell)

Open PowerShell in the project directory and run:

```powershell
.\install.ps1
```

Then start the app:
```powershell
npm run dev
```

### Linux / macOS (Bash)

```bash
chmod +x install.sh
./install.sh
```

Then start the app:
```bash
npm run dev
```

**What the script does:**
- ✅ Checks/installs Node.js
- ✅ Installs all npm dependencies
- ✅ Sets up SQLite database
- ✅ Seeds database with initial content
- ✅ Installs Ollama (local LLM)
- ✅ Downloads llama3.2 model (~2GB)
- ✅ Creates `.env` configuration file
- ✅ Starts Ollama server

---

## 🐳 Option 2: Docker (Easiest - All Platforms)

**Prerequisites:** Docker and Docker Compose installed

```bash
docker-compose up
```

That's it! The app will be available at http://localhost:3000

**What Docker does:**
- ✅ Builds the application container
- ✅ Sets up Ollama container with llama3.2 model
- ✅ Connects everything automatically
- ✅ No local Node.js or Ollama installation needed

To stop:
```bash
docker-compose down
```

---

## 🔧 Option 3: Manual Installation

If the automated scripts don't work, follow these steps:

### Step 1: Install Node.js

**Windows:**
- Download from https://nodejs.org/ (LTS version)
- Or: `winget install OpenJS.NodeJS.LTS`

**macOS:**
```bash
brew install node
```

**Linux (Ubuntu/Debian):**
```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs
```

Verify installation:
```bash
node --version  # Should be 20+
npm --version
```

### Step 2: Install Project Dependencies

```bash
npm install
```

### Step 3: Setup Database

```bash
npm run db:push
npm run db:seed
```

### Step 4: Install Ollama

**Windows:**
```powershell
winget install Ollama.Ollama
```

**macOS / Linux:**
```bash
curl -fsSL https://ollama.ai/install.sh | sh
```

### Step 5: Start Ollama and Download Model

**Terminal 1 - Start Ollama:**
```bash
ollama serve
```

**Terminal 2 - Download Model:**
```bash
ollama pull llama3.2
```

This downloads ~2GB, so it may take a few minutes depending on your internet speed.

### Step 6: Create Environment File

Create `.env` in the project root:

```env
# Database
DATABASE_URL="file:./dev.db"

# LLM Configuration (Ollama)
LLM_PROVIDER=ollama
LLM_BASE_URL=http://127.0.0.1:11434
LLM_MODEL=llama3.2
LLM_API_KEY=ollama
```

### Step 7: Start the Application

```bash
npm run dev
```

Open http://localhost:3000 in your browser.

---

## ✅ Verification

After installation, verify everything works:

1. **App is running**: http://localhost:3000 should load
2. **Database**: Go to `/admin` - you should see content
3. **LLM**: Go to `/practice/ama` - you should see "LLM (Ollama) is active and ready!"

---

## 🆘 Troubleshooting

### "Node.js not found"
- Install Node.js 20+ from https://nodejs.org/
- Restart your terminal after installation

### "Ollama not found"
- Windows: Install via `winget install Ollama.Ollama`
- macOS/Linux: Run `curl -fsSL https://ollama.ai/install.sh | sh`
- Restart terminal after installation

### "Port 3000 already in use"
- Stop the process using port 3000
- Or change port: `npm run dev -- -p 3001`

### "LLM not available"
- Make sure Ollama is running: `ollama serve`
- Check model is downloaded: `ollama list`
- Download model: `ollama pull llama3.2`

### "Database errors"
- Delete `dev.db` file
- Run `npm run db:push` again
- Run `npm run db:seed` to populate data

### Docker issues
- Make sure Docker is running
- Check logs: `docker-compose logs`
- Rebuild: `docker-compose build --no-cache`

---

## 📋 System Requirements

- **Node.js**: 20.0.0 or higher
- **RAM**: 4GB minimum (8GB+ recommended for LLM)
- **Disk Space**: 5GB+ free space
- **OS**: 
  - Windows 10/11
  - macOS 10.15+
  - Linux (Ubuntu 20.04+, Debian 11+, etc.)

---

## 🚀 Next Steps

1. Complete onboarding at http://localhost:3000/onboarding
2. Start practicing in different modules
3. Generate more content via Admin Panel (`/admin`)
4. Track your progress at `/progress`

---

## 📚 Additional Documentation

- [QUICK_START.md](./QUICK_START.md) - Quick reference guide
- [README.md](./README.md) - Full project documentation
- [LLM_SETUP.md](./LLM_SETUP.md) - LLM configuration details
- [OLLAMA_TROUBLESHOOTING.md](./OLLAMA_TROUBLESHOOTING.md) - Ollama troubleshooting

