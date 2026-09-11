<div align="center">

# Anima

**Adaptive self-awareness experience** that reads *how* you answer, not just *what* you answer.

Combines question responses, reaction timing, answer-change behavior, and optional on-device face signal reading to generate a personalized, non-clinical profile — built as a stand/exhibition-ready progressive web app with local AI support.

[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Node](https://img.shields.io/badge/node-%E2%89%A518-339933?logo=node.js&logoColor=white)](package.json)
[![React](https://img.shields.io/badge/react-19-61DAFB?logo=react&logoColor=101010)](package.json)
[![Vite](https://img.shields.io/badge/vite-8-646CFF?logo=vite&logoColor=white)](package.json)
[![face-api.js](https://img.shields.io/badge/face--api.js-on--device-orange)](https://github.com/justadudewhohacks/face-api.js)
[![Ollama](https://img.shields.io/badge/AI-Ollama%20(local)-black?logo=ollama&logoColor=white)](https://ollama.ai)

</div>

---

## Table of Contents

- [Key Features](#-key-features)
- [Architecture](#-architecture)
- [User Flow](#-user-flow)
- [Getting Started](#-getting-started)
- [Project Structure](#-project-structure)
- [Tech Stack](#-tech-stack)
- [Privacy](#-privacy)
- [Documentation](#-documentation)
- [License](#-license)

## ✨ Key Features

| Feature | Description |
|---|---|
| 🔀 **Adaptive Question Routing** | First answers shape the second-round question set — no two sessions are identical |
| 🎯 **6-Layer Signal Reading** | Answer choices, reaction time, answer changes, face expression, emotion intensity, and face-answer alignment |
| 📷 **On-Device Face Analysis** | `face-api.js` runs entirely in-browser; no image data ever leaves the device |
| 🧠 **Local AI Result Enrichment** | Ollama-backed backend generates personalized result text via a job queue |
| 🛟 **Graceful Fallback** | If the AI server is unavailable, deterministic local copy takes over seamlessly |
| 📊 **Live Exhibition Dashboard** | Real-time anonymous statistics display for stand/event deployment |
| 🕶️ **Anonymous by Design** | Only anonymized axis scores are stored; no personal data collected |

## 🏗️ Architecture

```
┌─────────────────────────────────────────────┐
│                  Frontend                    │
│  React 19 + Vite SPA                        │
│  ┌──────────┐ ┌──────────┐ ┌──────────────┐ │
│  │ Question │ │  Signal  │ │   Result     │ │
│  │   Flow   │ │ Reading  │ │  Composition │ │
│  │(adaptive)│ │(face-api)│ │  (local +AI) │ │
│  └──────────┘ └──────────┘ └──────────────┘ │
└────────────────────┬────────────────────────┘
                     │ /api/ai-jobs
┌────────────────────▼────────────────────────┐
│               Backend (Express)              │
│  Job Queue · Rate Limiter · Ollama Bridge    │
│  Production: serves dist/ + API              │
└────────────────────┬────────────────────────┘
                     │
              ┌──────▼──────┐
              │   Ollama    │
              │ (local LLM) │
              └─────────────┘
```

Everything that can run without a network call does — question routing, scoring, and result copy all have local, deterministic implementations. Ollama only *enriches* the result; it is never a hard dependency.

## 🖥️ User Flow

1. **Home** — Select gender and age range
2. **Privacy & Camera** — Consent and optional camera permission
3. **Pool 1** — 4 broad signal-gathering questions
4. **Pool 2** — 11 adaptive questions shaped by Pool 1 answers
5. **Analysis** — Scores computed, AI result text requested via job queue
6. **Result** — Multi-stage personalized profile with axis comparisons

## 🚀 Getting Started

### Prerequisites

- **Node.js** ≥ 18
- **Ollama** ([install guide](https://ollama.ai)) — optional, for AI-enriched results

### 1. Clone and install

```bash
git clone https://github.com/Asperant/Anima.git
cd Anima
npm install
cd server && npm install && cd ..
```

### 2. Configure environment

```bash
cp .env.example .env
cp server/.env.example server/.env
```

Edit `.env` with your Firebase config (optional — app works without it).

### 3. Pull an Ollama model (optional)

```bash
ollama pull qwen2.5:7b-instruct
```

### 4. Run in development

```bash
# Terminal 1 — Backend
npm run dev:server

# Terminal 2 — Frontend
npm run dev
```

Open `http://localhost:5173`

### 5. Production mode

```bash
npm run start:prod
# → builds frontend + starts server at http://localhost:8787
```

### 6. Exhibition mode (Cloudflare tunnel + QR code)

For stand/event deployment, expose the local build over a public Cloudflare tunnel and generate a scannable QR code automatically:

```bash
./start-cloudflare-tunnel.sh
```

Requires [`cloudflared`](https://github.com/cloudflare/cloudflared) and `qrencode` on PATH. It builds the frontend, starts the server, opens a tunnel, and writes the QR code to `dist/qr.png`.

## 📁 Project Structure

```
src/
├── pages/           # User flow screens (Home, Pool1, Pool2, Result, etc.)
├── components/      # Shared UI components (QuestionCard)
├── context/         # React context (TestContext, FaceTrackingContext)
├── hooks/           # Custom hooks (useFaceApi)
├── services/        # AI service, Firebase service
├── utils/           # Question routing, scoring, result composition
└── data/            # Question bank (questionBank.json)

server/
└── index.js         # Express API — AI job queue, rate limiter, static serving

public/
└── models/          # face-api.js model weights (TinyFaceDetector, FaceExpression)

docs/
├── architecture.md
├── product-context.md
└── testing-checklist.md
```

## 🔧 Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, React Router 7, Vite 8 |
| Styling | Vanilla CSS with glassmorphism and micro-animations |
| Face Analysis | face-api.js (TinyFaceDetector + FaceExpression) |
| Backend | Express with FIFO job queue and rate limiting |
| AI | Ollama (qwen2.5 family) via local HTTP |
| Database | Firebase / Firestore (anonymous score storage) |
| Charts | Recharts |

## 🔒 Privacy

- Camera images **never leave the device** — face-api.js runs entirely in-browser
- Only anonymized axis scores are persisted to Firestore
- No personal data is collected or stored
- AI prompts are cleared from memory after processing

## 📖 Documentation

- [Architecture](docs/architecture.md) — System design and data flow
- [Product Context](docs/product-context.md) — What Anima does and MVP boundaries
- [Testing Checklist](docs/testing-checklist.md) — Manual verification steps
- [Local AI Setup](LOCAL_AI_SETUP.md) — Ollama installation and configuration

## 📄 License

Released under the [MIT License](LICENSE).
