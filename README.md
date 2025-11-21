# 🎤 AMA & Spaces English Coach

<div align="center">

![Next.js](https://img.shields.io/badge/Next.js-14-black?style=for-the-badge&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5.3-blue?style=for-the-badge&logo=typescript)
![Prisma](https://img.shields.io/badge/Prisma-5.7-2D3748?style=for-the-badge&logo=prisma)
![Ollama](https://img.shields.io/badge/Ollama-LLM-FF6D5B?style=for-the-badge)

**A production-ready web application for improving spoken English for hosting AMA and Spaces-style conversations**

[Features](#-features) • [Quick Start](#-quick-start) • [Documentation](#-documentation) • [Tech Stack](#-tech-stack)

</div>

---

## ✨ Features

### 🎯 Practice Modules
- **Chunks & Phrases** - SRS-based phrase practice with pronunciation scoring and AI feedback
- **AMA Simulation** - Hosting practice with diplomatic language feedback and LLM-enhanced analysis
- **Shadowing** - Real-time shadowing with accuracy metrics
- **Retelling** - Comprehension practice with coverage scoring and AI structure analysis
- **Cold Call** - Quick response drills (5-10 seconds) with instant AI feedback

### 🤖 AI-Powered Features
- **LLM-Enhanced Feedback** - Detailed analysis using local Ollama or cloud LLMs
- **Content Generation** - Generate questions, phrases, and practice clips via Admin Panel
- **Pronunciation Analysis** - AI-powered pronunciation and intonation feedback
- **Structure Analysis** - LLM analysis of retelling structure and logic

### 📊 Progress & Analytics
- **Comprehensive Metrics** - WPM, filler rate, accuracy, coverage scores
- **Visual Charts** - Track progress over time with Chart.js visualizations
- **Streaks & Goals** - Motivation tools with daily goals and streaks

### 🛠️ Admin Panel
- **Content Management** - CRUD interface for all content libraries
- **AI Content Generation** - Generate questions, phrases, and clips with one click
- **LLM Status Monitoring** - Real-time LLM availability checking

---

## 🚀 Quick Start

### One-Command Installation

**Windows:**
```powershell
.\install.ps1
npm run dev
```

**Linux / macOS:**
```bash
chmod +x install.sh && ./install.sh
npm run dev
```

**Docker (All Platforms):**
```bash
docker-compose up
```

**That's it!** Open http://localhost:3000

📖 **See [START_HERE.md](./START_HERE.md) for detailed instructions**

---

## 📚 Documentation

- **[START_HERE.md](./START_HERE.md)** - Quick start guide
- **[INSTALL.md](./INSTALL.md)** - Detailed installation instructions
- **[QUICK_START.md](./QUICK_START.md)** - Quick reference
- **[LLM_SETUP.md](./LLM_SETUP.md)** - LLM configuration guide
- **[LLM_USAGE.md](./LLM_USAGE.md)** - Where and how LLM is used
- **[OLLAMA_TROUBLESHOOTING.md](./OLLAMA_TROUBLESHOOTING.md)** - Troubleshooting Ollama

---

## 🛠️ Tech Stack

- **Framework**: Next.js 14 (App Router) + TypeScript
- **Styling**: Tailwind CSS
- **Database**: SQLite (dev) / PostgreSQL (prod) + Prisma ORM
- **LLM**: Ollama (local) / OpenAI / Anthropic / Custom APIs
- **Audio**: Web Audio API + MediaRecorder
- **STT**: Browser SpeechRecognition API
- **TTS**: Browser SpeechSynthesis API
- **Charts**: Chart.js + react-chartjs-2

---

## 📋 Prerequisites

- **Node.js** 20+ (installed automatically by scripts)
- **npm** or **yarn**
- **Ollama** (for local LLM - installed automatically by scripts)
- **4GB+ RAM** (8GB+ recommended for LLM)

---

## 🎯 Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/ama-spaces-english-coach.git
cd ama-spaces-english-coach
```

### 2. Run Installation Script

Choose your platform:

**Windows:**
```powershell
.\install.ps1
```

**Linux / macOS:**
```bash
chmod +x install.sh
./install.sh
```

**Docker:**
```bash
docker-compose up
```

### 3. Start the Application

```bash
npm run dev
```

### 4. Open in Browser

Navigate to http://localhost:3000

---

## 🎓 Usage

1. **Complete Onboarding** (`/onboarding`) - Set your baseline assessment
2. **Practice** - Use different modules to improve specific skills
3. **Track Progress** (`/progress`) - View analytics and charts
4. **Generate Content** (`/admin`) - Create more practice material with AI

---

## 🤖 LLM Integration

The application supports multiple LLM providers:

- **Ollama** (local, recommended) - Free, runs on your machine
- **OpenAI** - GPT-4, GPT-3.5
- **Anthropic** - Claude models
- **Custom APIs** - Any OpenAI-compatible API

See [LLM_SETUP.md](./LLM_SETUP.md) for configuration details.

---

## 📁 Project Structure

```
├── app/                    # Next.js app directory
│   ├── api/               # API routes
│   ├── practice/          # Practice modules
│   ├── admin/             # Admin panel
│   └── progress/          # Analytics
├── components/            # React components
├── lib/                   # Utilities and business logic
│   ├── llm-adapter.ts    # LLM integration
│   ├── llm-feedback.ts   # AI feedback generation
│   └── llm-content-generator.ts  # Content generation
├── prisma/                # Database schema and migrations
├── scripts/               # Installation and setup scripts
├── install.ps1           # Windows installer
├── install.sh            # Linux/Mac installer
└── docker-compose.yml    # Docker setup
```

---

## 🧪 Development

```bash
# Install dependencies
npm install

# Setup database
npm run db:push
npm run db:seed

# Run development server
npm run dev

# Run tests
npm test

# Build for production
npm run build
npm start
```

---

## 📝 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run db:push` - Push database schema
- `npm run db:seed` - Seed database with initial data
- `npm run db:studio` - Open Prisma Studio
- `npm run install:all` - Full installation (Windows)
- `npm run install:linux` - Full installation (Linux/Mac)
- `npm run docker:up` - Start with Docker

---

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](./LICENSE) file for details.

---

## 🙏 Acknowledgments

- Built with [Next.js](https://nextjs.org/)
- LLM integration via [Ollama](https://ollama.ai/)
- Database management with [Prisma](https://www.prisma.io/)
- UI styling with [Tailwind CSS](https://tailwindcss.com/)

---

## ⭐ Show Your Support

If you find this project helpful, please give it a ⭐ on GitHub!

---

<div align="center">

**Made with ❤️ for English learners**

[Report Bug](https://github.com/yourusername/ama-spaces-english-coach/issues) • [Request Feature](https://github.com/yourusername/ama-spaces-english-coach/issues) • [Documentation](./START_HERE.md)

</div>
