# 🚀 Quick Start Guide

## One-Command Installation

### Windows (PowerShell)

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

### Docker (All Platforms)

```bash
docker-compose up
```

The app will be available at http://localhost:3000

---

## What Gets Installed

The installation script automatically:

1. ✅ Checks for Node.js (installs if missing on Linux/Mac)
2. ✅ Installs all npm dependencies
3. ✅ Sets up SQLite database
4. ✅ Seeds database with initial content
5. ✅ Installs Ollama (local LLM)
6. ✅ Downloads llama3.2 model
7. ✅ Creates `.env` configuration file
8. ✅ Starts Ollama server

---

## Manual Installation (if scripts don't work)

### 1. Install Node.js
- **Windows**: Download from https://nodejs.org/ or `winget install OpenJS.NodeJS.LTS`
- **macOS**: `brew install node`
- **Linux**: Follow instructions at https://nodejs.org/

### 2. Install Dependencies
```bash
npm install
```

### 3. Setup Database
```bash
npm run db:push
npm run db:seed
```

### 4. Install Ollama
- **Windows**: `winget install Ollama.Ollama` or download from https://ollama.ai
- **macOS/Linux**: `curl -fsSL https://ollama.ai/install.sh | sh`

### 5. Start Ollama and Download Model
```bash
ollama serve
ollama pull llama3.2
```

### 6. Create .env file
Create `.env` in the root directory:
```env
DATABASE_URL="file:./dev.db"
LLM_PROVIDER=ollama
LLM_BASE_URL=http://127.0.0.1:11434
LLM_MODEL=llama3.2
LLM_API_KEY=ollama
```

### 7. Start the App
```bash
npm run dev
```

---

## Troubleshooting

### Ollama not starting
- Make sure Ollama is installed: `ollama --version`
- Start manually: `ollama serve`
- Check if port 11434 is available

### Model not downloading
- Check internet connection
- Try manually: `ollama pull llama3.2`
- Check disk space (model is ~2GB)

### Database errors
- Delete `dev.db` and run `npm run db:push` again
- Run `npm run db:seed` to populate initial data

### Port 3000 already in use
- Change port in `package.json`: `"dev": "next dev -p 3001"`
- Or stop the process using port 3000

---

## Next Steps

1. Open http://localhost:3000
2. Go through onboarding to set your baseline
3. Start practicing in different modules
4. Use Admin Panel (`/admin`) to generate more content with AI

---

## System Requirements

- **Node.js**: 20+ 
- **RAM**: 4GB+ (8GB+ recommended for LLM)
- **Disk Space**: 5GB+ (for dependencies and LLM model)
- **OS**: Windows 10+, macOS 10.15+, Linux (Ubuntu 20.04+)

---

## Need Help?

- Check `README.md` for detailed documentation
- Check `LLM_SETUP.md` for LLM configuration
- Check `OLLAMA_TROUBLESHOOTING.md` for Ollama issues

