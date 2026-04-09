# AI Agent Tutor — Full-Stack Learning Platform

An AI-powered interactive learning platform that teaches full-stack web development through personalized tutoring, coding exercises, code reviews, quizzes, and project suggestions.

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│                  React + Tailwind CSS                   │
│  Landing │ Dashboard │ Lessons │ Editor │ Chat │ Projects│
└──────────────────────┬──────────────────────────────────┘
                       │ REST API (JSON)
┌──────────────────────▼──────────────────────────────────┐
│              Express.js  Backend  (Node.js)             │
│  Auth │ Lessons │ Submit │ Chat │ Progress │ Projects   │
│                       │                                  │
│           ┌───────────▼────────────┐                    │
│           │   Agent Orchestrator   │                    │
│           │                        │                    │
│           │  • Tutor Agent         │                    │
│           │  • Exercise Generator  │  Google Gemini API │
│           │  • Code Review Agent   │◄──────────────────►│
│           │  • Debugging Agent     │                    │
│           │  • Quiz Agent          │                    │
│           │  • Project Mentor      │                    │
│           │  • Learning Planner    │                    │
│           └────────────────────────┘                    │
└──────────────────────┬──────────────────────────────────┘
                       │
               ┌───────▼───────┐
               │   MongoDB     │
               │  (Database)   │
               └───────────────┘
```

## Tech Stack

| Layer     | Technology |
|-----------|------------|
| Frontend  | React, Tailwind CSS v4, Monaco Editor, Recharts |
| Backend   | Node.js, Express.js |
| AI        | Google Gemini (via @google/generative-ai) |
| Database  | MongoDB + Mongoose |
| Auth      | JWT + bcrypt |
| Deploy    | Docker, Docker Compose |

## Quick Start

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)
- Google Gemini API key

### 1. Clone & Configure

```bash
cd ai-tutor/backend
cp .env.example .env
# Edit .env and add your GOOGLE_API_KEY
```

### 2. Install & Seed

```bash
# Backend
cd backend
npm install
npm run seed     # Populate lessons, exercises, projects

# Frontend
cd ../frontend
npm install
```

### 3. Run

```bash
# Terminal 1 — Backend
cd backend
npm run dev      # http://localhost:5000

# Terminal 2 — Frontend
cd frontend
npm run dev      # http://localhost:5173
```

### 4. Use

1. Open http://localhost:5173
2. Create an account
3. Start learning!

## Docker Deployment

```bash
# From project root
docker-compose up --build
# Frontend: http://localhost:3000
# Backend:  http://localhost:5000
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register new user |
| POST | /api/auth/login | Login |
| GET  | /api/auth/me | Get current user |
| GET  | /api/lessons | List all lessons |
| GET  | /api/lessons/:id | Get lesson detail |
| POST | /api/code/submit | Submit code for AI review |
| POST | /api/code/debug | Debug code with AI |
| POST | /api/ai/chat | Chat with AI tutor |
| POST | /api/ai/explain | Explain a concept |
| POST | /api/ai/exercise | Generate an exercise |
| POST | /api/ai/quiz | Generate a quiz |
| POST | /api/ai/learning-plan | Generate learning roadmap |
| GET  | /api/projects | List projects |
| POST | /api/projects/suggest | AI project suggestion |
| GET  | /api/progress | Get learning progress |
| POST | /api/progress/update | Update lesson progress |

## Project Structure

```
ai-tutor/
├── backend/
│   ├── agents/          # 7 AI agents + orchestrator
│   ├── config/          # MongoDB connection
│   ├── middleware/       # Auth + rate limiting
│   ├── models/          # Mongoose schemas
│   ├── routes/          # API routes
│   ├── seeds/           # Sample data
│   └── server.js        # Entry point
├── frontend/
│   ├── src/
│   │   ├── api/         # Axios client
│   │   ├── components/  # Reusable UI
│   │   ├── context/     # Auth context
│   │   └── pages/       # 10 pages
│   └── index.html
├── docker-compose.yml
└── README.md
```

## Security

- JWT authentication with 7-day expiry
- bcrypt password hashing (12 rounds)
- API rate limiting (100 req/15min general, 20 req/min AI)
- Helmet security headers
- CORS configuration
- Sandboxed code execution (iframe)

## Learning Topics

HTML · CSS · JavaScript · React · Node.js · Express.js · MongoDB · Git & GitHub · System Design
