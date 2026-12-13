# AI Agent Tutor — Full-Stack Learning Platform

An industry-grade, AI-powered interactive learning platform for full-stack web development featuring **real-time SSE streaming tutoring**, **null-origin sandboxed code execution**, **multi-agent orchestration**, **OpenAPI 3.0 documentation**, **Zod input validation**, and **gamified progress tracking**.

## Architecture

```
┌──────────────────────────────────────────────────────────────────────┐
│                   React 19 + Tailwind CSS + Monaco                   │
│  Landing │ Dashboard │ Modules │ Lesson + Quiz │ Sandbox Editor │ Chat│
└───────────────────────────────┬──────────────────────────────────────┘
                                │ REST + Server-Sent Events (SSE)
┌───────────────────────────────▼──────────────────────────────────────┐
│                  Express.js Backend (Node.js)                        │
│  Helmet │ Rate Limiters │ Zod Validation │ Correlation IDs │ OpenAPI │
│                               │                                      │
│           ┌───────────────────▼────────────────────┐                 │
│           │           Agent Orchestrator           │                 │
│           │  • Tutor Agent (SSE Stream + Cache)    │                 │
│           │  • Code Review Agent                   │  OpenRouter API │
│           │  • Debugging Agent                     │◄───────────────►│
│           │  • Exercise & Quiz Agents              │  (with Offline  │
│           │  • Project Mentor & Learning Planner   │   Demo Fallback)│
│           └────────────────────────────────────────┘                 │
└───────────────────────────────┬──────────────────────────────────────┘
                                │
                        ┌───────▼───────┐
                        │    MongoDB    │
                        │  (Indexed)    │
                        └───────────────┘
```

## Key Engineering Highlights

- **Real-Time SSE Streaming & Multi-Turn Memory**: `POST /api/ai/chat/stream` streams tokens in real time from OpenRouter (`stream: true`) with conversation history, `AbortController` cancellation, retry/exponential backoff, TTL caching on concept explanations, and automatic Demo Mode fallback when no live API key is configured.
- **Null-Origin Sandboxed Code Runner**: Executes JavaScript inside an isolated `<iframe sandbox="allow-scripts">` (no `allow-same-origin`) with a 2.5s infinite-loop timeout watchdog and `postMessage` console capture, plus live isolated HTML & CSS previews.
- **Defense-in-Depth Security**: Zod request validation with mass-assignment protection, `react-markdown` rendering (no `dangerouslySetInnerHTML`), bcrypt (12 rounds) + JWT auth, active rate limiting (`apiLimiter`, `authLimiter`, `aiLimiter`), Helmet CSP headers, and indexed Mongoose schemas.
- **Observability & API Docs**: Structured JSON request logs with `X-Request-Id` correlation IDs, AI latency/cache/fallback telemetry (`/api/ai/metrics` and `/api/health`), and interactive Swagger UI (`/api/docs`).
- **Automated Testing & CI**: Native `node:test` backend suite + GitHub Actions CI running backend tests, ESLint, and Vite production builds.

## Tech Stack

| Layer     | Technology |
|-----------|------------|
| Frontend  | React 19, Vite, Tailwind CSS, Monaco Editor, Recharts, `react-markdown` |
| Backend   | Node.js, Express.js, Zod, Helmet, `express-rate-limit` |
| AI        | Multi-agent architecture via OpenRouter (`google/gemini-2.0-flash-001`) |
| Database  | MongoDB + Mongoose (indexed schemas) |
| Auth      | JWT + bcryptjs (12 rounds) |
| Ops / CI  | Docker Compose (with healthchecks), Swagger/OpenAPI 3.0, GitHub Actions |

## Quick Start

### Prerequisites
- Node.js 20+ (or 18+)
- MongoDB (local or Atlas)
- OpenRouter API key (optional — runs in Demo Mode without one)

### 1. Configure Environment

```bash
cp .env.example backend/.env
# Edit backend/.env and optionally set OPENROUTER_API_KEY
```

### 2. Install & Seed

```bash
# Backend
npm install --prefix backend
npm run seed --prefix backend

# Frontend
npm install --prefix frontend
```

### 3. Run

```bash
# Terminal 1 — Backend (http://localhost:5001)
npm run dev --prefix backend

# Terminal 2 — Frontend (http://localhost:5173)
npm run dev --prefix frontend
```

- **App:** http://localhost:5173
- **API Docs (Swagger UI):** http://localhost:5001/api/docs
- **Health & Telemetry:** http://localhost:5001/api/health

## Testing & Verification

```bash
# Backend unit & API tests
npm test --prefix backend

# Frontend lint & production build
npm run lint --prefix frontend
npm run build --prefix frontend
```

## Docker Deployment

```bash
docker compose up --build
# Frontend: http://localhost:3000
# Backend:  http://localhost:5001
```
