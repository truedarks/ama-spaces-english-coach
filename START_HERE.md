# 🎯 START HERE - One Command Installation

Welcome! This guide will help you install and run the AMA & Spaces English Coach application with **just one command**.

---

## ⚡ Quick Installation

### Windows Users

1. Open **PowerShell** in this folder
2. Run:
   ```powershell
   .\install.ps1
   ```
3. After installation completes, start the app:
   ```powershell
   npm run dev
   ```
4. Open http://localhost:3000 in your browser

### Linux / macOS Users

1. Open **Terminal** in this folder
2. Run:
   ```bash
   chmod +x install.sh
   ./install.sh
   ```
3. After installation completes, start the app:
   ```bash
   npm run dev
   ```
4. Open http://localhost:3000 in your browser

### Docker Users (All Platforms)

If you have Docker installed:

```bash
docker-compose up
```

That's it! The app will be available at http://localhost:3000

---

## 📦 What Gets Installed

The installation script automatically installs:

- ✅ **Node.js** (if not already installed)
- ✅ **All npm packages** (Next.js, React, Prisma, etc.)
- ✅ **SQLite database** (set up and seeded with content)
- ✅ **Ollama** (local LLM server)
- ✅ **llama3.2 model** (~2GB download)
- ✅ **Configuration files** (.env)

**Total installation time:** 5-15 minutes (depending on internet speed)

---

## ✅ After Installation

1. **Verify installation:**
   - App loads at http://localhost:3000
   - Admin panel works at http://localhost:3000/admin
   - LLM status shows "available" in practice modules

2. **Start practicing:**
   - Complete onboarding at `/onboarding`
   - Try different practice modules
   - Generate more content via Admin Panel

---

## 🆘 Having Issues?

### Script doesn't run
- **Windows**: Right-click PowerShell → "Run as Administrator"
- **Linux/Mac**: Make sure script is executable: `chmod +x install.sh`

### Node.js not found
- Install manually from https://nodejs.org/ (version 20+)
- Restart terminal after installation

### Ollama installation fails
- **Windows**: Install manually: `winget install Ollama.Ollama`
- **Linux/Mac**: Install manually: `curl -fsSL https://ollama.ai/install.sh | sh`
- Restart terminal after installation

### Port 3000 already in use
- Stop other applications using port 3000
- Or change port: `npm run dev -- -p 3001`

### LLM not working
- Make sure Ollama is running: `ollama serve`
- Check model: `ollama list` (should show llama3.2)
- Download model: `ollama pull llama3.2`

---

## 📚 More Help

- **Detailed Installation**: See [INSTALL.md](./INSTALL.md)
- **Quick Reference**: See [QUICK_START.md](./QUICK_START.md)
- **LLM Setup**: See [LLM_SETUP.md](./LLM_SETUP.md)
- **Troubleshooting**: See [OLLAMA_TROUBLESHOOTING.md](./OLLAMA_TROUBLESHOOTING.md)

---

## 🎉 Ready to Start?

Run the installation command for your platform above, then open http://localhost:3000!

Good luck with your English practice! 🚀

