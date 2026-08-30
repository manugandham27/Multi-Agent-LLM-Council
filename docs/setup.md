# LLM Council — Setup & Installation Guide

## Prerequisites
- **Node.js**: v18+ or v20+
- **Python**: v3.9+ or v3.11+
- **npm**: v9+ or v10+

## Local Quickstart (Zero-Dependency SQLite / Demo Mode)

### 1. Install Dependencies
```bash
npm install
cd apps/ai-service && pip install -r requirements.txt && cd ../..
```

### 2. Database Migration & Seed
```bash
npx prisma db push
npx prisma generate
npx ts-node prisma/seed.ts
```

### 3. Run Development Servers
Start all 3 services concurrently:
```bash
npm run dev
```

Or run services individually in separate terminals:
- **FastAPI AI Service**: `npm run dev:ai` (Runs on `http://localhost:8000`)
- **NestJS REST API**: `npm run dev:api` (Runs on `http://localhost:3001`)
- **Next.js Web UI**: `npm run dev:web` (Runs on `http://localhost:3000`)

---

## Docker Setup
To run PostgreSQL, NestJS API, FastAPI AI Service, and Next.js Web UI using Docker Compose:

```bash
docker-compose up --build
```
- Web App: `http://localhost:3000`
- API Docs: `http://localhost:3001`
- AI Service: `http://localhost:8000`

---

## Environment Configuration (`.env`)
Create a `.env` file in root based on `.env.example`:

```env
NODE_ENV=development
PORT=3001
AI_SERVICE_PORT=8000
AI_SERVICE_URL=http://localhost:8000
API_URL=http://localhost:3001
NEXT_PUBLIC_API_URL=http://localhost:3001
DATABASE_URL=file:./dev.db
JWT_SECRET=super-secret-jwt-key-llm-council-2026
DEMO_MODE=true

# Provider Keys (Optional in Demo Mode)
OPENAI_API_KEY=
GOOGLE_API_KEY=
ANTHROPIC_API_KEY=
DEEPSEEK_API_KEY=
MISTRAL_API_KEY=
OLLAMA_BASE_URL=http://localhost:11434
```
